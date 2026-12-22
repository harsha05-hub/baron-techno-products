import hashlib
import hmac
import os
import secrets
import time
from fastapi import Header, HTTPException, status

ADMIN_MOBILE = os.getenv("ADMIN_MOBILE", "7097212913").strip()
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "7097212013")
ADMIN_SECRET = os.getenv("ADMIN_SECRET", "btp-admin-session-secret-2026-change-in-prod")
TOKEN_TTL_SECONDS = 60 * 60 * 24  # 24 hours


def _hash_pw(pw: str) -> str:
    return hashlib.sha256(f"btp:{pw}".encode("utf-8")).hexdigest()


def verify_admin_credentials(mobile: str, password: str) -> bool:
    clean_mobile = (mobile or "").strip()
    expected_mobile = (os.getenv("ADMIN_MOBILE") or ADMIN_MOBILE).strip()
    expected_password = os.getenv("ADMIN_PASSWORD") or ADMIN_PASSWORD
    ok_mobile = hmac.compare_digest(clean_mobile, expected_mobile)
    ok_pw = hmac.compare_digest(_hash_pw(password or ""), _hash_pw(expected_password))
    return ok_mobile and ok_pw


def create_admin_token(mobile: str) -> str:
    ts = str(int(time.time()))
    nonce = secrets.token_hex(8)
    payload = f"{mobile}:{ts}:{nonce}"
    sig = hmac.new(ADMIN_SECRET.encode("utf-8"), payload.encode("utf-8"), hashlib.sha256).hexdigest()
    return f"{payload}.{sig}"


def verify_admin_token(token: str) -> str:
    try:
        payload, sig = token.rsplit(".", 1)
        mobile, ts_str, _nonce = payload.split(":", 2)
        ts = int(ts_str)
    except (ValueError, AttributeError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired admin session. Please log in again.",
        )

    expected_sig = hmac.new(
        ADMIN_SECRET.encode("utf-8"), payload.encode("utf-8"), hashlib.sha256
    ).hexdigest()
    if not hmac.compare_digest(sig, expected_sig):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid admin token. Please log in again.",
        )
    if time.time() - ts > TOKEN_TTL_SECONDS:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Admin session expired. Please log in again.",
        )
    return mobile


def require_admin(authorization: str = Header(default="")) -> str:
    if not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Admin authentication required.",
        )
    token = authorization[len("Bearer "):].strip()
    return verify_admin_token(token)
