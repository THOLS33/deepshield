# DeepShield AI — Product Requirements & Progress

## Original Problem
Build a production-ready full-stack Deepfake Image Detection web application with auth, dashboard, image upload + AI prediction, artifact explanations, Grad-CAM style heatmap, history, reports, admin panel, and settings. Original spec requested TensorFlow CNN; we agreed on a hybrid AI-vision (Gemini via Emergent LLM Key) + heuristic approach for accurate real-world detection in this environment.

## Architecture
- **Frontend:** React (CRA) + Tailwind + framer-motion + chart.js + phosphor-icons + sonner (toasts). Auth via JWT stored in `localStorage['deepshield_token']` + axios Bearer interceptor; also uses HttpOnly Lax cookies for defense in depth. Dark cybersecurity theme (Void Black + Electric Cyan + Neon Purple).
- **Backend:** FastAPI + Motor (async MongoDB) + bcrypt + PyJWT + Pillow + reportlab. AI detection uses `emergentintegrations` `LlmChat` with `gemini-3-flash-preview` (send_message + strict JSON schema). All routes prefixed `/api`.
- **DB:** MongoDB collections: `users`, `predictions`, `login_attempts`, `password_reset_tokens`. Indexes on email (unique), predictions (user_id, created_at desc).

## User Personas
- **Analyst / Journalist / T&S Reviewer** — needs auditable forensic verdicts, artifact explanations, heatmaps.
- **Admin** — manages users and monitors platform activity.

## Core Requirements (Static)
- JWT auth (signup, login, forgot/reset password, change password).
- Upload JPG/PNG/WEBP up to 10MB, drag-drop + preview.
- Hybrid AI + heuristic deepfake analysis with confidence, artifacts (severity), regions, and Grad-CAM style heatmap.
- Dashboard: total scans, fake/real counts, avg confidence, pie + bar charts, recent scans.
- History: grid with view/delete + CSV/PDF export.
- Admin panel: users list (with per-user scan count), predictions list, delete users/predictions, guarded against self-delete.
- Theme toggle (dark/light), profile update, change password.

## What's Been Implemented (2026-02 — MVP)
- ✅ Full auth flow (signup, login, logout, /me, forgot-password with dev_token, reset-password, change-password, brute-force lockout).
- ✅ Admin auto-seeded on startup (admin@deepshield.ai / Admin@12345).
- ✅ AI vision detection integrated via Gemini through Emergent LLM Key (real end-to-end verdicts).
- ✅ Heuristic signals (variance, edge energy, color balance) computed and displayed.
- ✅ Grad-CAM style heatmap rendered server-side (Pillow) with region overlays.
- ✅ Landing, About, Signup, Login, Forgot Password, Dashboard, Upload, History, Profile, Settings, Admin, 404 pages.
- ✅ PDF + CSV history exports.
- ✅ Recharts-style dashboard (chart.js pie + stacked bar).
- ✅ Design system per design_guidelines.json (Void & Voltage palette, Space Grotesk / Plus Jakarta Sans / JetBrains Mono).
- ✅ 25/25 backend tests passing + 12/12 frontend flows passing.

## Backlog (P1)
- P1: Compare mode (side-by-side original vs suspect for A/B verification).
- P1: Rate limits per user for /predict (currently unbounded, could burn credits).
- P1: Move `image_data_url` off Mongo into object storage (GridFS/S3) for large history lists.
- P1: Email delivery (SendGrid/Resend) for the password reset token instead of dev_token in body.
- P2: Batch scan (upload multiple images in one job).
- P2: Public share link for a verdict (view-only, no auth).
- P2: Team accounts / organization roles.

## Next Steps
- Show finish summary to user; collect feedback.
- If user wants improved detection accuracy, wire in a specialized real-vs-fake pretrained model as a secondary signal.
