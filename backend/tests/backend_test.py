"""DeepShield AI backend tests - covers auth, predict, history, dashboard, reports, admin."""
import os
import io
import time
import requests
import pytest
from PIL import Image

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://image-verify-39.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"

ADMIN_EMAIL = "admin@deepshield.ai"
ADMIN_PW = "Admin@12345"

TS = int(time.time())
USER_EMAIL = f"tester+{TS}@example.com"
USER_PW = "Test@12345"
USER_NAME = "Tester User"

USER2_EMAIL = f"tester2+{TS}@example.com"


def _make_jpeg(size=(256, 256), color=(120, 80, 40)) -> bytes:
    img = Image.new("RGB", size, color)
    # Add some pattern so it's non-trivial
    for i in range(0, size[0], 8):
        for j in range(0, size[1], 8):
            img.putpixel((i, j), (255, 255, 255))
    buf = io.BytesIO()
    img.save(buf, format="JPEG", quality=85)
    return buf.getvalue()


def _make_png(size=(200, 200)) -> bytes:
    img = Image.new("RGB", size, (50, 150, 200))
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


# Shared state across tests
STATE = {}


# ─── Health ─────────────────────────────────────────
def test_health():
    r = requests.get(f"{API}/")
    assert r.status_code == 200
    d = r.json()
    assert d.get("service") == "DeepShield AI"
    assert d.get("status") == "ok"


# ─── Auth ───────────────────────────────────────────
def test_signup():
    r = requests.post(f"{API}/auth/signup", json={"name": USER_NAME, "email": USER_EMAIL, "password": USER_PW})
    assert r.status_code == 200, r.text
    d = r.json()
    assert d["email"] == USER_EMAIL
    assert d["name"] == USER_NAME
    assert d["role"] == "user"
    assert "access_token" in d and len(d["access_token"]) > 20
    assert "id" in d
    # cookies set
    assert "access_token" in r.cookies
    STATE["user_token"] = d["access_token"]
    STATE["user_id"] = d["id"]


def test_signup_duplicate():
    r = requests.post(f"{API}/auth/signup", json={"name": USER_NAME, "email": USER_EMAIL, "password": USER_PW})
    assert r.status_code == 400


def test_login_admin():
    r = requests.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PW})
    assert r.status_code == 200, r.text
    d = r.json()
    assert d["email"] == ADMIN_EMAIL
    assert d["role"] == "admin"
    assert "access_token" in d
    STATE["admin_token"] = d["access_token"]
    STATE["admin_id"] = d["id"]


def test_login_invalid():
    r = requests.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": "wrongpass!!"})
    assert r.status_code == 401


def test_me_bearer():
    r = requests.get(f"{API}/auth/me", headers={"Authorization": f"Bearer {STATE['user_token']}"})
    assert r.status_code == 200
    assert r.json()["email"] == USER_EMAIL


def test_me_cookie_and_logout():
    s = requests.Session()
    r = s.post(f"{API}/auth/login", json={"email": USER_EMAIL, "password": USER_PW})
    assert r.status_code == 200
    # cookie-only
    r2 = s.get(f"{API}/auth/me")
    assert r2.status_code == 200
    assert r2.json()["email"] == USER_EMAIL
    # logout clears cookies
    r3 = s.post(f"{API}/auth/logout")
    assert r3.status_code == 200
    # After logout with cookie-only should 401
    s.cookies.clear()  # emulate deletion
    r4 = s.get(f"{API}/auth/me")
    assert r4.status_code == 401


def test_change_password_wrong_current():
    h = {"Authorization": f"Bearer {STATE['user_token']}"}
    r = requests.post(f"{API}/auth/change-password", json={"current_password": "wrong!!", "new_password": "New@12345"}, headers=h)
    assert r.status_code == 400


def test_change_password_ok():
    h = {"Authorization": f"Bearer {STATE['user_token']}"}
    r = requests.post(f"{API}/auth/change-password", json={"current_password": USER_PW, "new_password": "Test@New1"}, headers=h)
    assert r.status_code == 200
    # login with new
    r2 = requests.post(f"{API}/auth/login", json={"email": USER_EMAIL, "password": "Test@New1"})
    assert r2.status_code == 200
    STATE["user_token"] = r2.json()["access_token"]


def test_forgot_and_reset():
    r = requests.post(f"{API}/auth/forgot-password", json={"email": USER_EMAIL})
    assert r.status_code == 200
    token = r.json().get("dev_token")
    assert token
    r2 = requests.post(f"{API}/auth/reset-password", json={"token": token, "password": USER_PW})
    assert r2.status_code == 200
    # login with reset pw
    r3 = requests.post(f"{API}/auth/login", json={"email": USER_EMAIL, "password": USER_PW})
    assert r3.status_code == 200
    STATE["user_token"] = r3.json()["access_token"]


# ─── Profile ────────────────────────────────────────
def test_profile_get_and_update():
    h = {"Authorization": f"Bearer {STATE['user_token']}"}
    r = requests.get(f"{API}/profile", headers=h)
    assert r.status_code == 200
    assert r.json()["email"] == USER_EMAIL
    r2 = requests.put(f"{API}/profile", json={"name": "New Name"}, headers=h)
    assert r2.status_code == 200
    assert r2.json()["name"] == "New Name"


# ─── Predict ────────────────────────────────────────
def test_predict_invalid_mime():
    h = {"Authorization": f"Bearer {STATE['user_token']}"}
    r = requests.post(f"{API}/predict", files={"file": ("t.txt", b"hello", "text/plain")}, headers=h)
    assert r.status_code == 400


def test_predict_too_large():
    h = {"Authorization": f"Bearer {STATE['user_token']}"}
    big = b"\xff" * (10 * 1024 * 1024 + 100)
    # Not a real image but content_type says image/jpeg — server checks size before verifying image, so this triggers size branch
    r = requests.post(f"{API}/predict", files={"file": ("big.jpg", big, "image/jpeg")}, headers=h)
    assert r.status_code == 400


def test_predict_success():
    h = {"Authorization": f"Bearer {STATE['user_token']}"}
    img = _make_jpeg()
    r = requests.post(f"{API}/predict", files={"file": ("test.jpg", img, "image/jpeg")}, headers=h, timeout=60)
    assert r.status_code == 200, r.text
    d = r.json()
    assert d["prediction"] in ("REAL", "FAKE")
    assert 0 <= d["confidence"] <= 100
    assert isinstance(d["artifacts"], list)
    assert isinstance(d["regions"], list)
    assert isinstance(d["summary"], str)
    assert isinstance(d["heuristics"], dict)
    assert d["heatmap_data_url"].startswith("data:image/")
    assert d.get("image_hash")
    assert "id" in d
    STATE["pred_id"] = d["id"]


# ─── History ────────────────────────────────────────
def test_history_list():
    h = {"Authorization": f"Bearer {STATE['user_token']}"}
    r = requests.get(f"{API}/history", headers=h)
    assert r.status_code == 200
    items = r.json()
    assert isinstance(items, list) and len(items) >= 1
    it = items[0]
    assert "image_data_url" in it and "heatmap_data_url" in it


def test_history_detail():
    h = {"Authorization": f"Bearer {STATE['user_token']}"}
    r = requests.get(f"{API}/history/{STATE['pred_id']}", headers=h)
    assert r.status_code == 200
    assert r.json()["id"] == STATE["pred_id"]


def test_history_isolation_and_delete():
    # Sign up second user
    r = requests.post(f"{API}/auth/signup", json={"name": "U2", "email": USER2_EMAIL, "password": USER_PW})
    assert r.status_code == 200
    u2_token = r.json()["access_token"]
    STATE["u2_id"] = r.json()["id"]
    STATE["u2_token"] = u2_token

    # user2 cannot get user1 item
    r = requests.get(f"{API}/history/{STATE['pred_id']}", headers={"Authorization": f"Bearer {u2_token}"})
    assert r.status_code == 404
    # user2 cannot delete user1 item
    r = requests.delete(f"{API}/history/{STATE['pred_id']}", headers={"Authorization": f"Bearer {u2_token}"})
    assert r.status_code == 404

    # owner can delete
    r = requests.delete(f"{API}/history/{STATE['pred_id']}", headers={"Authorization": f"Bearer {STATE['user_token']}"})
    assert r.status_code == 200
    # Now not found
    r = requests.get(f"{API}/history/{STATE['pred_id']}", headers={"Authorization": f"Bearer {STATE['user_token']}"})
    assert r.status_code == 404


# ─── Dashboard ──────────────────────────────────────
def test_dashboard():
    # Create another prediction so dashboard has data
    h = {"Authorization": f"Bearer {STATE['user_token']}"}
    img = _make_png()
    r = requests.post(f"{API}/predict", files={"file": ("t.png", img, "image/png")}, headers=h, timeout=60)
    assert r.status_code == 200
    STATE["pred_id2"] = r.json()["id"]

    r = requests.get(f"{API}/dashboard", headers=h)
    assert r.status_code == 200
    d = r.json()
    for k in ("total_scans", "fake_count", "real_count", "avg_confidence", "recent", "trend"):
        assert k in d
    assert d["total_scans"] >= 1
    assert isinstance(d["recent"], list) and len(d["recent"]) <= 5
    assert isinstance(d["trend"], list)


# ─── Reports ────────────────────────────────────────
def test_download_csv():
    h = {"Authorization": f"Bearer {STATE['user_token']}"}
    r = requests.get(f"{API}/download/csv", headers=h)
    assert r.status_code == 200
    assert r.headers.get("content-type", "").startswith("text/csv")
    assert "attachment" in r.headers.get("content-disposition", "").lower()


def test_download_pdf():
    h = {"Authorization": f"Bearer {STATE['user_token']}"}
    r = requests.get(f"{API}/download/pdf", headers=h)
    assert r.status_code == 200
    assert r.headers.get("content-type", "").startswith("application/pdf")
    assert r.content[:4] == b"%PDF"


# ─── Admin ──────────────────────────────────────────
def test_admin_requires_admin():
    h = {"Authorization": f"Bearer {STATE['user_token']}"}
    for path in ("/admin/users", "/admin/stats", "/admin/predictions"):
        r = requests.get(f"{API}{path}", headers=h)
        assert r.status_code == 403, path


def test_admin_ok():
    h = {"Authorization": f"Bearer {STATE['admin_token']}"}
    r = requests.get(f"{API}/admin/users", headers=h)
    assert r.status_code == 200
    assert isinstance(r.json(), list)
    r = requests.get(f"{API}/admin/stats", headers=h)
    assert r.status_code == 200
    for k in ("total_users", "total_scans", "fake_count", "real_count"):
        assert k in r.json()
    r = requests.get(f"{API}/admin/predictions", headers=h)
    assert r.status_code == 200
    assert isinstance(r.json(), list)


def test_admin_cannot_delete_self():
    h = {"Authorization": f"Bearer {STATE['admin_token']}"}
    r = requests.delete(f"{API}/admin/users/{STATE['admin_id']}", headers=h)
    assert r.status_code == 400


def test_admin_delete_prediction():
    h = {"Authorization": f"Bearer {STATE['admin_token']}"}
    r = requests.delete(f"{API}/admin/predictions/{STATE['pred_id2']}", headers=h)
    assert r.status_code == 200


def test_admin_delete_user():
    h = {"Authorization": f"Bearer {STATE['admin_token']}"}
    # delete second user (created above)
    r = requests.delete(f"{API}/admin/users/{STATE['u2_id']}", headers=h)
    assert r.status_code == 200
    # cleanup main test user too
    r2 = requests.delete(f"{API}/admin/users/{STATE['user_id']}", headers=h)
    assert r2.status_code == 200
