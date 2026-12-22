from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field, field_validator


class ProductOut(BaseModel):
    id: int
    category_id: int
    category_slug: Optional[str] = None
    name: str
    model_code: str = ""
    description: str = ""
    image_url: str = ""
    specs: List[str] = []
    brochure_url: str = ""
    is_popular: bool = False
    is_service_card: bool = False
    is_shop_featured: bool = False

    class Config:
        from_attributes = True


class CategorySummaryOut(BaseModel):
    id: int
    slug: str
    name: str
    short_title: str
    tagline: str = ""
    hero_image: str = ""
    show_in_nav: bool = False
    show_in_footer: bool = False
    is_new: bool = False
    display_order: int = 0

    class Config:
        from_attributes = True


class CategoryDetailOut(CategorySummaryOut):
    description: str = ""
    features: List[str] = []
    specifications: List[str] = []
    applications: List[str] = []
    brochure_url: str = ""
    brochure_label: str = ""
    products: List[ProductOut] = []


class SparePartOut(BaseModel):
    id: int
    name: str
    group_name: str
    image_url: str
    description: str = ""

    class Config:
        from_attributes = True


class GalleryItemOut(BaseModel):
    id: int
    title: str
    item_type: str
    image_url: str

    class Config:
        from_attributes = True


class DownloadItemOut(BaseModel):
    id: int
    title: str
    category: str
    file_url: str
    file_type: str
    description: str = ""

    class Config:
        from_attributes = True


class CertificateOut(BaseModel):
    id: int
    title: str
    issuer: str
    image_url: str

    class Config:
        from_attributes = True


class CaptchaOut(BaseModel):
    token: str
    question: str


class InquiryCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=200)
    email: str = Field(..., min_length=5, max_length=200)
    phone: str = Field(default="", max_length=50)
    service: str = Field(default="", max_length=200)
    message: str = Field(..., min_length=5, max_length=4000)
    source: str = Field(default="contact", max_length=80)
    captcha_token: Optional[str] = None
    captcha_answer: Optional[str] = None

    @field_validator("email")
    @classmethod
    def validate_email(cls, v: str) -> str:
        v = v.strip()
        if "@" not in v or "." not in v.split("@")[-1]:
            raise ValueError("Please enter a valid email address.")
        return v

    @field_validator("name", "message")
    @classmethod
    def strip_required(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("This field cannot be empty.")
        return v


class InquiryOut(BaseModel):
    id: int
    name: str
    email: str
    phone: str
    service: str
    message: str
    source: str
    created_at: datetime

    class Config:
        from_attributes = True
