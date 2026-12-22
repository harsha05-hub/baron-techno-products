import hashlib
import hmac
import os
import random
import time
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Inquiry
from ..schemas import CaptchaOut, InquiryCreate, InquiryOut

router = APIRouter(prefix="/api", tags=["inquiries"])

CAPTCHA_SECRET = os.getenv("CAPTCHA_SECRET", "btp-local-dev-captcha-secret-2026")
CAPTCHA_TTL_SECONDS = 900


def _sign_captcha(answer: int, ts: int) -> str:
    payload = f"{answer}:{ts}".encode("utf-8")
    sig = hmac.new(CAPTCHA_SECRET.encode("utf-8"), payload, hashlib.sha256).hexdigest()
    return f"{ts}.{sig}"


def _verify_captcha(token: str, user_answer: str) -> bool:
    try:
        ts_str, sig = token.split(".", 1)
        ts = int(ts_str)
        ans = int(user_answer.strip())
    except (ValueError, AttributeError):
        return False
    if abs(time.time() - ts) > CAPTCHA_TTL_SECONDS:
        return False
    expected = _sign_captcha(ans, ts)
    return hmac.compare_digest(expected, token)


@router.get("/captcha", response_model=CaptchaOut)
def get_captcha():
    a = random.randint(2, 12)
    b = random.randint(1, 9)
    ts = int(time.time())
    token = _sign_captcha(a + b, ts)
    return CaptchaOut(token=token, question=f"{a} + {b} = ?")


@router.post("/inquiries", response_model=InquiryOut, status_code=status.HTTP_201_CREATED)
def create_inquiry(payload: InquiryCreate, db: Session = Depends(get_db)):
    if payload.source == "contact":
        if not payload.captcha_token or not payload.captcha_answer:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Please solve the verification sum before submitting.",
            )
        if not _verify_captcha(payload.captcha_token, payload.captcha_answer):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Incorrect verification sum. Please try again.",
            )

    inquiry = Inquiry(
        name=payload.name,
        email=payload.email,
        phone=payload.phone.strip(),
        service=payload.service.strip(),
        message=payload.message,
        source=payload.source,
    )
    db.add(inquiry)
    db.commit()
    db.refresh(inquiry)
    return inquiry


from ..auth import require_admin


@router.get("/inquiries", response_model=List[InquiryOut])
def list_inquiries(_admin: str = Depends(require_admin), db: Session = Depends(get_db)):
    return db.query(Inquiry).order_by(Inquiry.created_at.desc()).limit(100).all()
