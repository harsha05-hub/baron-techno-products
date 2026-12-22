import random
import string
from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, status
from pydantic import BaseModel, Field, field_validator
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Order

router = APIRouter(prefix="/api/orders", tags=["orders"])


class OrderCreate(BaseModel):
    product_id: Optional[int] = None
    product_name: str = Field(..., min_length=2, max_length=250)
    model_code: str = Field(default="", max_length=120)
    quantity: int = Field(default=1, ge=1, le=500)
    customer_name: str = Field(..., min_length=2, max_length=200)
    phone: str = Field(..., min_length=6, max_length=50)
    email: str = Field(default="", max_length=200)
    address: str = Field(..., min_length=5, max_length=1000)
    notes: str = Field(default="", max_length=1000)

    @field_validator("customer_name", "product_name", "phone", "address")
    @classmethod
    def strip_required(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("This field cannot be empty.")
        return v


class OrderOut(BaseModel):
    id: int
    order_ref: str
    product_id: Optional[int] = None
    product_name: str
    model_code: str
    quantity: int
    customer_name: str
    phone: str
    email: str
    address: str
    notes: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


def _generate_order_ref(db: Session) -> str:
    for _ in range(10):
        suffix = "".join(random.choices(string.digits, k=5))
        ref = f"BTP-{suffix}"
        if not db.query(Order).filter(Order.order_ref == ref).first():
            return ref
    return f"BTP-{int(datetime.now().timestamp())}"


@router.post("", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
def create_order(payload: OrderCreate, db: Session = Depends(get_db)):
    order = Order(
        order_ref=_generate_order_ref(db),
        product_id=payload.product_id,
        product_name=payload.product_name,
        model_code=payload.model_code.strip(),
        quantity=payload.quantity,
        customer_name=payload.customer_name,
        phone=payload.phone,
        email=payload.email.strip(),
        address=payload.address,
        notes=payload.notes.strip(),
        status="Pending",
    )
    db.add(order)
    db.commit()
    db.refresh(order)
    return order
