"""PDF and CSV report generation for prediction records."""
import io
import csv
from datetime import datetime
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle


def generate_csv(rows: list[dict]) -> bytes:
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(["Image Name", "Prediction", "Confidence (%)", "Date", "Summary"])
    for r in rows:
        writer.writerow([
            r.get("image_name", ""),
            r.get("prediction", ""),
            r.get("confidence", ""),
            r.get("created_at", ""),
            r.get("summary", ""),
        ])
    return buf.getvalue().encode("utf-8")


def generate_pdf(rows: list[dict], user_email: str) -> bytes:
    buf = io.BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=A4, topMargin=40, bottomMargin=40)
    styles = getSampleStyleSheet()
    story = []

    title_style = ParagraphStyle(
        "title", parent=styles["Title"], textColor=colors.HexColor("#00E5FF"), fontSize=22, spaceAfter=6
    )
    small = ParagraphStyle("small", parent=styles["Normal"], fontSize=9, textColor=colors.grey)

    story.append(Paragraph("DeepShield AI — Detection Report", title_style))
    story.append(Paragraph(f"Generated for {user_email} on {datetime.utcnow().strftime('%Y-%m-%d %H:%M UTC')}", small))
    story.append(Spacer(1, 16))

    data = [["Image Name", "Prediction", "Confidence", "Date"]]
    for r in rows:
        data.append([
            (r.get("image_name") or "")[:40],
            r.get("prediction", ""),
            f"{r.get('confidence', 0)}%",
            (r.get("created_at") or "")[:19],
        ])

    table = Table(data, colWidths=[200, 90, 90, 130])
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#111827")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.HexColor("#00E5FF")),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#374151")),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F9FAFB")]),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
    ]))
    story.append(table)

    story.append(Spacer(1, 24))
    story.append(Paragraph(f"Total records: {len(rows)}", small))
    story.append(Paragraph("© DeepShield AI — Forensic Deepfake Detection", small))

    doc.build(story)
    return buf.getvalue()
