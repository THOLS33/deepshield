# DeepShield AI — Deployment Guide

Full-stack deepfake detection app: FastAPI + MongoDB backend, React (CRA/craco) frontend, Gemini vision for AI analysis.

This project is ready to deploy. It was cleaned up from an Emergent-platform export:
- The Emergent-only proxy (`emergentintegrations`, `EMERGENT_LLM_KEY`) was replaced with the standard `google-genai` SDK and a normal `GEMINI_API_KEY`.
- Missing files (`server.py`, `reports.py`, `tailwind.config.js`, `postcss.config.js`) were restored.
- `requirements.txt` was trimmed to just what the app imports (the original had 90+ packages frozen from a shared base image).
- Both backend and frontend have been build-tested successfully in a clean environment.

## What you need before deploying (all free)

1. **MongoDB Atlas** account — free M0 cluster: https://www.mongodb.com/cloud/atlas/register
   - Create a cluster, add a database user, allow access from `0.0.0.0/0` (or Render's IPs) under Network Access.
   - Copy the connection string (Drivers → Python) — this is your `MONGO_URL`.
2. **Gemini API key** — free at https://aistudio.google.com/apikey
3. **GitHub** account (Render and Vercel both deploy from a repo).
4. **Render** account (backend): https://render.com
5. **Vercel** account (frontend): https://vercel.com

## 1. Push this project to GitHub

```bash
cd deepguard2
git init
git add .
git commit -m "DeepShield AI - ready to deploy"
git branch -M main
git remote add origin https://github.com/<your-username>/deepshield.git
git push -u origin main
```

## 2. Deploy the backend on Render

1. Render dashboard → **New → Web Service** → connect your GitHub repo.
2. Root directory: `backend`
3. Build command: `pip install -r requirements.txt`
4. Start command: `uvicorn server:app --host 0.0.0.0 --port $PORT`
5. Add environment variables (Render → Environment tab):
   - `MONGO_URL` = your Atlas connection string
   - `DB_NAME` = `deepshield_db`
   - `CORS_ORIGINS` = `*` (tighten to your Vercel URL after step 3)
   - `GEMINI_API_KEY` = your Gemini key
   - `JWT_SECRET` = a long random string (`python3 -c "import secrets; print(secrets.token_hex(32))"`)
   - `ADMIN_EMAIL` / `ADMIN_PASSWORD` = your choice — this account is auto-created on first boot
6. Deploy. Note the resulting URL, e.g. `https://deepshield-backend.onrender.com`.

A `render.yaml` blueprint is included if you'd rather use Render's "New → Blueprint" flow instead of manual setup.

**Free-tier note:** Render's free web services spin down after 15 minutes of inactivity and take ~30-50s to wake up on the next request — the first login/scan after idle time will be slow. This is normal.

## 3. Deploy the frontend on Vercel

1. Vercel dashboard → **Add New → Project** → import the same repo.
2. Root directory: `frontend`
3. Framework preset: Create React App (Vercel should auto-detect via `vercel.json`).
4. Add environment variable:
   - `REACT_APP_BACKEND_URL` = your Render URL from step 2 (no trailing slash)
5. Deploy. You'll get a URL like `https://deepshield.vercel.app` — **this is your access link.**

## 4. Lock down CORS (recommended)

Once you have your Vercel URL, go back to Render → Environment → set:
```
CORS_ORIGINS=https://deepshield.vercel.app
```
and redeploy the backend.

## Local development

**Backend:**
```bash
cd backend
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # fill in MONGO_URL and GEMINI_API_KEY
uvicorn server:app --reload
```

**Frontend:**
```bash
cd frontend
yarn install
cp .env.example .env   # point at http://localhost:8000 for local backend
yarn start
```

## Notes

- Auth uses JWT stored both as an httpOnly cookie and returned to the frontend for `localStorage` + `Authorization: Bearer` fallback — this is what makes cross-domain auth (Vercel ↔ Render) work correctly.
- The admin account is seeded automatically on backend startup from `ADMIN_EMAIL`/`ADMIN_PASSWORD`.
- `backend/.env` and `frontend/.env` in this zip are for **local dev only** — they are gitignored and contain a freshly generated JWT secret, not the one from the original export.
