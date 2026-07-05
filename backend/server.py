"""DeepShield AI — Deepfake Detection FastAPI backend."""
from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

import os
import io
import secrets
import logging
import uuid
from datetime import datetime, timezone, timedelta
from typing import Optional

from fastapi import FastAPI, APIRouter, Request, Response, Depends, HTTPException, UploadFile, File
from fastapi.responses import StreamingResponse
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
from pydantic import BaseModel, EmailStr, Field
from PIL import Image

from auth import (
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token,
    set_auth_cookies,
    clear_auth_cookies,
    get_current_user,
    require_admin,
)
from detection import analyze_deepfake
from reports import generate_csv, generate_pdf

# ─── MongoDB ──────────────────────────────────────────────────────────────────
mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

# ─── App ──────────────────────────────────────────────────────────────────────
app = FastAPI(title="DeepShield AI")
api = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("deepshield")

MAX_UPLOAD_SIZE = 10 * 1024 * 1024  # 10 MB
ALLOWED_MIME = {"image/jpeg", "image/png", "image/jpg", "image/webp"}
MAX_FAILED_LOGINS = 5
LOCKOUT_MINUTES = 15


# ─── Models ───────────────────────────────────────────────────────────────────
class SignupBody(BaseModel):
    name: str = Field(..., min_length=1, max_length=80)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)


class LoginBody(BaseModel):
    email: EmailStr
    password: str


class ForgotBody(BaseModel):
    email: EmailStr


class ResetBody(BaseModel):
    token: str
    password: str = Field(..., min_length=6, max_length=128)


class ChangePasswordBody(BaseModel):
    current_password: str
    new_password: str = Field(..., min_length=6, max_length=128)


class ProfileUpdateBody(BaseModel):
    name: Optional[str] = Field(None, max_length=80)


# ─── Helpers ──────────────────────────────────────────────────────────────────
def _user_out(user: dict) -> dict:
    return {
        "id": user.get("id") or str(user.get("_id", "")),
        "name": user.get("name", ""),
        "email": user.get("email", ""),
        "role": user.get("role", "user"),
        "created_at": user.get("created_at"),
    }


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


async def _issue_tokens(response: Response, user: dict) -> None:
    uid = str(user["_id"])
    access = create_access_token(uid, user["email"], user.get("role", "user"))
    refresh = create_refresh_token(uid)
    set_auth_cookies(response, access, refresh)


async def _brute_force_check(email: str, request: Request) -> None:
    ip = request.client.host if request.client else "unknown"
    key = f"{ip}:{email.lower()}"
    doc = await db.login_attempts.find_one({"identifier": key})
    if not doc:
        return
    if doc.get("count", 0) >= MAX_FAILED_LOGINS:
        last = doc.get("last_attempt")
        if last and isinstance(last, str):
            last_dt = datetime.fromisoformat(last)
            if last_dt.tzinfo is None:
                last_dt = last_dt.replace(tzinfo=timezone.utc)
            if datetime.now(timezone.utc) - last_dt < timedelta(minutes=LOCKOUT_MINUTES):
                raise HTTPException(status_code=429, detail="Too many failed attempts. Try again later.")
            else:
                await db.login_attempts.delete_one({"identifier": key})


async def _record_failed_login(email: str, request: Request) -> None:
    ip = request.client.host if request.client else "unknown"
    key = f"{ip}:{email.lower()}"
    await db.login_attempts.update_one(
        {"identifier": key},
        {"$inc": {"count": 1}, "$set": {"last_attempt": _now_iso()}},
        upsert=True,
    )


async def _clear_failed_login(email: str, request: Request) -> None:
    ip = request.client.host if request.client else "unknown"
    await db.login_attempts.delete_one({"identifier": f"{ip}:{email.lower()}"})


# ─── Auth endpoints ───────────────────────────────────────────────────────────
@api.post("/auth/signup")
async def signup(body: SignupBody, response: Response):
    email = body.email.lower()
    if await db.users.find_one({"email": email}):
        raise HTTPException(status_code=400, detail="Email already registered")
    doc = {
        "name": body.name.strip(),
        "email": email,
        "password_hash": hash_password(body.password),
        "role": "user",
        "created_at": _now_iso(),
    }
    result = await db.users.insert_one(doc)
    doc["_id"] = result.inserted_id
    access = create_access_token(str(result.inserted_id), email, "user")
    refresh = create_refresh_token(str(result.inserted_id))
    set_auth_cookies(response, access, refresh)
    return {**_user_out({**doc, "id": str(result.inserted_id)}), "access_token": access}


@api.post("/auth/login")
async def login(body: LoginBody, request: Request, response: Response):
    email = body.email.lower()
    await _brute_force_check(email, request)
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(body.password, user["password_hash"]):
        await _record_failed_login(email, request)
        raise HTTPException(status_code=401, detail="Invalid email or password")
    await _clear_failed_login(email, request)
    access = create_access_token(str(user["_id"]), user["email"], user.get("role", "user"))
    refresh = create_refresh_token(str(user["_id"]))
    set_auth_cookies(response, access, refresh)
    return {**_user_out({**user, "id": str(user["_id"])}), "access_token": access}


@api.post("/auth/logout")
async def logout(response: Response):
    clear_auth_cookies(response)
    return {"message": "Logged out"}


@api.get("/auth/me")
async def me(user: dict = Depends(get_current_user)):
    return _user_out(user)


@api.post("/auth/forgot-password")
async def forgot_password(body: ForgotBody):
    user = await db.users.find_one({"email": body.email.lower()})
    # Always return generic response to avoid enumeration
    if user:
        token = secrets.token_urlsafe(32)
        await db.password_reset_tokens.insert_one({
            "token": token,
            "user_id": str(user["_id"]),
            "expires_at": (datetime.now(timezone.utc) + timedelta(hours=1)).isoformat(),
            "used": False,
            "created_at": _now_iso(),
        })
        logger.info(f"[FORGOT-PASSWORD] Reset token for {body.email}: {token}")
        return {"message": "If the email exists, a reset token has been generated.", "dev_token": token}
    return {"message": "If the email exists, a reset token has been generated."}


@api.post("/auth/reset-password")
async def reset_password(body: ResetBody):
    doc = await db.password_reset_tokens.find_one({"token": body.token})
    if not doc:
        raise HTTPException(status_code=400, detail="Invalid or expired token")
    if doc.get("used"):
        raise HTTPException(status_code=400, detail="Token already used")
    expires = doc.get("expires_at")
    if isinstance(expires, str):
        exp_dt = datetime.fromisoformat(expires)
        if exp_dt.tzinfo is None:
            exp_dt = exp_dt.replace(tzinfo=timezone.utc)
        if datetime.now(timezone.utc) > exp_dt:
            raise HTTPException(status_code=400, detail="Token expired")
    await db.users.update_one(
        {"_id": ObjectId(doc["user_id"])},
        {"$set": {"password_hash": hash_password(body.password)}},
    )
    await db.password_reset_tokens.update_one({"_id": doc["_id"]}, {"$set": {"used": True}})
    return {"message": "Password reset successful"}


@api.post("/auth/change-password")
async def change_password(body: ChangePasswordBody, user: dict = Depends(get_current_user)):
    full = await db.users.find_one({"_id": ObjectId(user["id"])})
    if not full or not verify_password(body.current_password, full["password_hash"]):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    await db.users.update_one(
        {"_id": ObjectId(user["id"])},
        {"$set": {"password_hash": hash_password(body.new_password)}},
    )
    return {"message": "Password changed"}


# ─── Profile ──────────────────────────────────────────────────────────────────
@api.get("/profile")
async def get_profile(user: dict = Depends(get_current_user)):
    return _user_out(user)


@api.put("/profile")
async def update_profile(body: ProfileUpdateBody, user: dict = Depends(get_current_user)):
    updates: dict = {}
    if body.name is not None:
        updates["name"] = body.name.strip()
    if updates:
        await db.users.update_one({"_id": ObjectId(user["id"])}, {"$set": updates})
    fresh = await db.users.find_one({"_id": ObjectId(user["id"])})
    return _user_out({**fresh, "id": str(fresh["_id"])})


# ─── Prediction ───────────────────────────────────────────────────────────────
@api.post("/predict")
async def predict(request: Request, file: UploadFile = File(...), user: dict = Depends(get_current_user)):
    if file.content_type not in ALLOWED_MIME:
        raise HTTPException(status_code=400, detail="Only JPG, JPEG, PNG or WEBP images are allowed")
    data = await file.read()
    if not data:
        raise HTTPException(status_code=400, detail="Empty file")
    if len(data) > MAX_UPLOAD_SIZE:
        raise HTTPException(status_code=400, detail="File size exceeds 10MB")
    # verify it's actually a valid image
    try:
        Image.open(io.BytesIO(data)).verify()
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid image file")

    session_id = f"predict-{uuid.uuid4()}"
    try:
        result = await analyze_deepfake(data, file.content_type, session_id)
    except Exception as e:
        logger.exception("analyze_deepfake failed")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {e}")

    # store record (without full image binary; keep heatmap data url separately)
    doc = {
        "user_id": user["id"],
        "user_email": user["email"],
        "image_name": file.filename or "upload.jpg",
        "content_type": file.content_type,
        "prediction": result["prediction"],
        "confidence": result["confidence"],
        "artifacts": result["artifacts"],
        "regions": result["regions"],
        "summary": result["summary"],
        "heuristics": result["heuristics"],
        "image_hash": result["image_hash"],
        "heatmap_data_url": result["heatmap_data_url"],
        "image_data_url": _bytes_to_data_url(data, file.content_type),
        "created_at": _now_iso(),
    }
    ins = await db.predictions.insert_one(doc)
    doc["id"] = str(ins.inserted_id)
    doc.pop("_id", None)
    return doc


def _bytes_to_data_url(data: bytes, mime: str) -> str:
    import base64
    b = base64.b64encode(data).decode("utf-8")
    return f"data:{mime};base64,{b}"


# ─── History ──────────────────────────────────────────────────────────────────
@api.get("/history")
async def list_history(user: dict = Depends(get_current_user), limit: int = 100):
    cursor = db.predictions.find({"user_id": user["id"]}).sort("created_at", -1).limit(limit)
    items = []
    async for d in cursor:
        d["id"] = str(d["_id"])
        d.pop("_id", None)
        items.append(d)
    return items


@api.get("/history/{item_id}")
async def get_history_item(item_id: str, user: dict = Depends(get_current_user)):
    try:
        d = await db.predictions.find_one({"_id": ObjectId(item_id), "user_id": user["id"]})
    except Exception:
        raise HTTPException(status_code=404, detail="Not found")
    if not d:
        raise HTTPException(status_code=404, detail="Not found")
    d["id"] = str(d["_id"])
    d.pop("_id", None)
    return d


@api.delete("/history/{item_id}")
async def delete_history(item_id: str, user: dict = Depends(get_current_user)):
    try:
        result = await db.predictions.delete_one({"_id": ObjectId(item_id), "user_id": user["id"]})
    except Exception:
        raise HTTPException(status_code=404, detail="Not found")
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"message": "Deleted"}


@api.delete("/history")
async def delete_all_history(user: dict = Depends(get_current_user)):
    result = await db.predictions.delete_many({"user_id": user["id"]})
    return {"deleted": result.deleted_count}


# ─── Dashboard ────────────────────────────────────────────────────────────────
@api.get("/dashboard")
async def dashboard(user: dict = Depends(get_current_user)):
    total = await db.predictions.count_documents({"user_id": user["id"]})
    fake = await db.predictions.count_documents({"user_id": user["id"], "prediction": "FAKE"})
    real = await db.predictions.count_documents({"user_id": user["id"], "prediction": "REAL"})

    # avg confidence
    pipeline = [
        {"$match": {"user_id": user["id"]}},
        {"$group": {"_id": None, "avg_conf": {"$avg": "$confidence"}}},
    ]
    avg_conf = 0.0
    async for row in db.predictions.aggregate(pipeline):
        avg_conf = float(row.get("avg_conf") or 0.0)

    # recent
    recent = []
    cursor = db.predictions.find({"user_id": user["id"]}).sort("created_at", -1).limit(5)
    async for d in cursor:
        recent.append({
            "id": str(d["_id"]),
            "image_name": d.get("image_name"),
            "prediction": d.get("prediction"),
            "confidence": d.get("confidence"),
            "created_at": d.get("created_at"),
        })

    # last 7 days trend
    from collections import defaultdict
    counts = defaultdict(lambda: {"REAL": 0, "FAKE": 0})
    since = (datetime.now(timezone.utc) - timedelta(days=7)).isoformat()
    cursor = db.predictions.find({"user_id": user["id"], "created_at": {"$gte": since}})
    async for d in cursor:
        created = d.get("created_at", "")[:10]
        counts[created][d.get("prediction", "REAL")] += 1
    trend = [
        {"date": day, "REAL": v["REAL"], "FAKE": v["FAKE"]}
        for day, v in sorted(counts.items())
    ]

    return {
        "total_scans": total,
        "fake_count": fake,
        "real_count": real,
        "avg_confidence": round(avg_conf, 2),
        "recent": recent,
        "trend": trend,
    }


# ─── Reports ──────────────────────────────────────────────────────────────────
async def _fetch_user_predictions(user_id: str) -> list[dict]:
    rows = []
    cursor = db.predictions.find({"user_id": user_id}).sort("created_at", -1)
    async for d in cursor:
        rows.append({
            "image_name": d.get("image_name", ""),
            "prediction": d.get("prediction", ""),
            "confidence": d.get("confidence", 0),
            "created_at": d.get("created_at", ""),
            "summary": d.get("summary", ""),
        })
    return rows


@api.get("/download/csv")
async def download_csv(user: dict = Depends(get_current_user)):
    rows = await _fetch_user_predictions(user["id"])
    data = generate_csv(rows)
    return StreamingResponse(
        io.BytesIO(data),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=deepshield_history.csv"},
    )


@api.get("/download/pdf")
async def download_pdf(user: dict = Depends(get_current_user)):
    rows = await _fetch_user_predictions(user["id"])
    data = generate_pdf(rows, user["email"])
    return StreamingResponse(
        io.BytesIO(data),
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=deepshield_history.pdf"},
    )


# ─── Admin ────────────────────────────────────────────────────────────────────
@api.get("/admin/users")
async def admin_users(_admin: dict = Depends(require_admin)):
    users = []
    async for u in db.users.find().sort("created_at", -1):
        scans = await db.predictions.count_documents({"user_id": str(u["_id"])})
        users.append({
            "id": str(u["_id"]),
            "name": u.get("name"),
            "email": u.get("email"),
            "role": u.get("role", "user"),
            "created_at": u.get("created_at"),
            "scans": scans,
        })
    return users


@api.get("/admin/stats")
async def admin_stats(_admin: dict = Depends(require_admin)):
    total_users = await db.users.count_documents({})
    total_scans = await db.predictions.count_documents({})
    fake = await db.predictions.count_documents({"prediction": "FAKE"})
    real = await db.predictions.count_documents({"prediction": "REAL"})
    return {
        "total_users": total_users,
        "total_scans": total_scans,
        "fake_count": fake,
        "real_count": real,
    }


@api.delete("/admin/users/{user_id}")
async def admin_delete_user(user_id: str, admin: dict = Depends(require_admin)):
    if str(admin["id"]) == user_id:
        raise HTTPException(status_code=400, detail="Cannot delete yourself")
    try:
        oid = ObjectId(user_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid user id")
    result = await db.users.delete_one({"_id": oid})
    await db.predictions.delete_many({"user_id": user_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "User and all their scans deleted"}


@api.delete("/admin/predictions/{item_id}")
async def admin_delete_prediction(item_id: str, _admin: dict = Depends(require_admin)):
    try:
        result = await db.predictions.delete_one({"_id": ObjectId(item_id)})
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid id")
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"message": "Deleted"}


@api.get("/admin/predictions")
async def admin_predictions(_admin: dict = Depends(require_admin), limit: int = 200):
    rows = []
    async for d in db.predictions.find().sort("created_at", -1).limit(limit):
        rows.append({
            "id": str(d["_id"]),
            "user_id": d.get("user_id"),
            "user_email": d.get("user_email"),
            "image_name": d.get("image_name"),
            "prediction": d.get("prediction"),
            "confidence": d.get("confidence"),
            "created_at": d.get("created_at"),
        })
    return rows


# ─── Health ───────────────────────────────────────────────────────────────────
@api.get("/")
async def root():
    return {"service": "DeepShield AI", "status": "ok"}


app.include_router(api)

# ─── CORS ─────────────────────────────────────────────────────────────────────
origins = os.environ.get("CORS_ORIGINS", "*").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origin_regex=".*",
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─── Startup ──────────────────────────────────────────────────────────────────
@app.on_event("startup")
async def on_startup():
    # indexes
    try:
        await db.users.create_index("email", unique=True)
        await db.login_attempts.create_index("identifier")
        await db.password_reset_tokens.create_index("token", unique=True)
        await db.predictions.create_index([("user_id", 1), ("created_at", -1)])
    except Exception as e:
        logger.warning(f"index setup: {e}")

    # seed admin
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@deepshield.ai").lower()
    admin_pw = os.environ.get("ADMIN_PASSWORD", "Admin@12345")
    existing = await db.users.find_one({"email": admin_email})
    if not existing:
        await db.users.insert_one({
            "name": "DeepShield Admin",
            "email": admin_email,
            "password_hash": hash_password(admin_pw),
            "role": "admin",
            "created_at": _now_iso(),
        })
        logger.info(f"Seeded admin user: {admin_email}")
    elif not verify_password(admin_pw, existing["password_hash"]):
        await db.users.update_one({"email": admin_email}, {"$set": {"password_hash": hash_password(admin_pw)}})
        logger.info(f"Refreshed admin password for {admin_email}")


@app.on_event("shutdown")
async def on_shutdown():
    client.close()
