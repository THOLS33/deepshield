"""AI-powered hybrid deepfake detection using Gemini vision + heuristic image analysis"""
import os
import io
import json
import base64
import re
import hashlib
from typing import Any
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
from google import genai
from google.genai import types


DEFAULT_MODEL_NAME = "gemini-2.5-flash"

SYSTEM_PROMPT = """You are DeepShield-AI, an expert forensic image analyst specializing in detecting AI-generated or manipulated (deepfake) imagery.

You analyze images for these specific artifacts:
- Facial blending inconsistency (asymmetric skin tones at boundaries)
- Skin texture mismatch (unnatural smoothness or repetition)
- Eye asymmetry (pupils, iris texture, reflection mismatch)
- JPEG compression anomalies (Error Level Analysis clues)
- Lighting inconsistency (multiple light sources, wrong shadows)
- GAN-generated patterns (checkerboard artifacts, over-smoothing)
- Background warping / inconsistency
- Unnatural teeth, hair, or ear structures

CRITICAL: Respond with STRICT JSON only. No prose before or after. Follow this exact schema:

{
  "prediction": "FAKE" or "REAL",
  "confidence": <float 0-100>,
  "artifacts": [
    {"type": "<artifact_name>", "severity": "low"|"medium"|"high", "description": "<one sentence>"}
  ],
  "regions": [
    {"x": <0-1 float>, "y": <0-1 float>, "width": <0-1 float>, "height": <0-1 float>, "reason": "<short>"}
  ],
  "summary": "<one sentence overall verdict>"
}

Guidelines:
- Give at least 3 artifacts if FAKE, at least 1 if REAL.
- Regions x,y,width,height are normalized (0.0-1.0) coordinates relative to image size.
- Include 2-4 regions of interest.
- Confidence: 90-99 for clear cases, 60-85 for moderate, 50-60 for uncertain.
- Be forensic and precise, not speculative."""


def _sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def _extract_json(text: str) -> dict:
    """Extract JSON object from LLM response robustly."""
    text = text.strip()
    # strip code fences if present
    text = re.sub(r"^```(?:json)?\s*", "", text)
    text = re.sub(r"\s*```$", "", text)
    # find first { and last }
    start = text.find("{")
    end = text.rfind("}")
    if start != -1 and end != -1 and end > start:
        text = text[start : end + 1]
    return json.loads(text)


def compute_heuristics(image_bytes: bytes) -> dict:
    """Compute simple image statistics used as extra evidence."""
    try:
        img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        w, h = img.size
        arr = np.asarray(img, dtype=np.float32)

        # Overall variance (higher = more natural detail; too low can indicate over-smoothing)
        variance = float(np.var(arr) / 10000.0)

        # High-frequency energy via Laplacian-like operator
        gray = arr.mean(axis=2)
        gy = np.diff(gray, axis=0)
        gx = np.diff(gray, axis=1)
        edge_energy = float((np.mean(np.abs(gy)) + np.mean(np.abs(gx))) / 2.0)

        # Channel color balance (unusual balance can indicate GAN artifacts)
        rgb_means = arr.mean(axis=(0, 1))
        color_balance = float(np.std(rgb_means))

        return {
            "width": w,
            "height": h,
            "variance": round(variance, 3),
            "edge_energy": round(edge_energy, 3),
            "color_balance": round(color_balance, 3),
            "size_bytes": len(image_bytes),
        }
    except Exception as e:
        return {"error": str(e)}


def render_heatmap_overlay(image_bytes: bytes, regions: list[dict]) -> str:
    """Render an overlay PNG that highlights suspicious regions with a red glow.
    Returns a data URL (base64)."""
    try:
        img = Image.open(io.BytesIO(image_bytes)).convert("RGBA")
        w, h = img.size

        # semi-transparent dark base
        overlay = Image.new("RGBA", (w, h), (0, 0, 0, 90))
        draw = ImageDraw.Draw(overlay)

        for r in regions or []:
            try:
                x = int(float(r.get("x", 0)) * w)
                y = int(float(r.get("y", 0)) * h)
                rw = int(float(r.get("width", 0.2)) * w)
                rh = int(float(r.get("height", 0.2)) * h)
                # clear the region (reduce opacity of overlay there) & draw red border + glow
                draw.rectangle([x, y, x + rw, y + rh], fill=(255, 40, 90, 60))
            except Exception:
                continue

        # blur then composite
        overlay_blur = overlay.filter(ImageFilter.GaussianBlur(radius=6))
        composed = Image.alpha_composite(img, overlay_blur)

        # add sharper red borders on top
        border = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        bdraw = ImageDraw.Draw(border)
        for r in regions or []:
            try:
                x = int(float(r.get("x", 0)) * w)
                y = int(float(r.get("y", 0)) * h)
                rw = int(float(r.get("width", 0.2)) * w)
                rh = int(float(r.get("height", 0.2)) * h)
                bdraw.rectangle([x, y, x + rw, y + rh], outline=(0, 229, 255, 255), width=3)
            except Exception:
                continue
        composed = Image.alpha_composite(composed, border)

        buf = io.BytesIO()
        composed.convert("RGB").save(buf, format="JPEG", quality=85)
        b64 = base64.b64encode(buf.getvalue()).decode("utf-8")
        return f"data:image/jpeg;base64,{b64}"
    except Exception:
        return ""


def prepare_image_for_llm(image_bytes: bytes, mime_type: str) -> tuple[str, str]:
    """Normalize image to JPEG or PNG, resize if too large, return (base64, mime)."""
    img = Image.open(io.BytesIO(image_bytes))
    # convert animated / other modes
    if getattr(img, "is_animated", False):
        img.seek(0)
    if img.mode not in ("RGB", "RGBA"):
        img = img.convert("RGB")

    # resize if very large
    max_dim = 1024
    if max(img.size) > max_dim:
        ratio = max_dim / float(max(img.size))
        img = img.resize((int(img.size[0] * ratio), int(img.size[1] * ratio)))

    buf = io.BytesIO()
    out_mime = "image/jpeg"
    if img.mode == "RGBA":
        img.save(buf, format="PNG")
        out_mime = "image/png"
    else:
        img.save(buf, format="JPEG", quality=90)
    return base64.b64encode(buf.getvalue()).decode("utf-8"), out_mime


async def analyze_deepfake(image_bytes: bytes, mime_type: str, session_id: str) -> dict:
    """Run hybrid AI + heuristic deepfake analysis. Returns full detection result."""
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY is not configured")

    b64, out_mime = prepare_image_for_llm(image_bytes, mime_type)
    heuristics = compute_heuristics(image_bytes)

    client = genai.Client(api_key=api_key)

    prompt_text = (
        "Analyze this image for deepfake / AI-generation artifacts. "
        f"Heuristics computed: {json.dumps(heuristics)}. "
        "Return the JSON verdict per the schema."
    )

    response = await client.aio.models.generate_content(
        model=DEFAULT_MODEL_NAME,
        contents=[
            types.Part.from_bytes(data=base64.b64decode(b64), mime_type=out_mime),
            prompt_text,
        ],
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_PROMPT,
        ),
    )
    raw_text = response.text

    try:
        parsed = _extract_json(raw_text)
    except Exception:
        # graceful fallback
        parsed = {
            "prediction": "FAKE",
            "confidence": 60.0,
            "artifacts": [
                {"type": "analysis_error", "severity": "low", "description": "Model returned non-JSON; using conservative default."}
            ],
            "regions": [{"x": 0.2, "y": 0.2, "width": 0.6, "height": 0.6, "reason": "General inspection area"}],
            "summary": "Automatic verdict fallback due to parsing issue.",
        }

    # normalize
    prediction = str(parsed.get("prediction", "REAL")).upper()
    if prediction not in ("REAL", "FAKE"):
        prediction = "FAKE" if float(parsed.get("confidence", 0)) > 60 else "REAL"
    confidence = float(parsed.get("confidence", 50.0))
    confidence = max(0.0, min(100.0, confidence))
    artifacts = parsed.get("artifacts", []) or []
    regions = parsed.get("regions", []) or []
    summary = parsed.get("summary", "")

    heatmap_data_url = render_heatmap_overlay(image_bytes, regions)

    return {
        "prediction": prediction,
        "confidence": round(confidence, 2),
        "artifacts": artifacts,
        "regions": regions,
        "summary": summary,
        "heuristics": heuristics,
        "heatmap_data_url": heatmap_data_url,
        "image_hash": _sha256(image_bytes),
    }
