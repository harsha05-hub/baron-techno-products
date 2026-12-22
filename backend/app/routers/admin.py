import base64
import json
import re
import secrets
from pathlib import Path
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session, joinedload

from ..auth import create_admin_token, require_admin, verify_admin_credentials
from ..database import get_db
from ..models import (
    Certificate,
    DownloadItem,
    GalleryItem,
    Inquiry,
    Order,
    Product,
    ProductCategory,
    SparePart,
)
from ..settings_store import get_editable_settings, update_settings

router = APIRouter(prefix="/api/admin", tags=["admin"])

UPLOAD_DIR = Path(__file__).resolve().parent.parent.parent / "uploads"
ALLOWED_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".gif"}
MAX_UPLOAD_BYTES = 5 * 1024 * 1024  # 5 MB

INQUIRY_STATUSES = {"New", "In Progress", "Resolved", "Closed"}
ORDER_STATUSES = {"Pending", "Confirmed", "Dispatched", "Delivered", "Cancelled"}


class LoginRequest(BaseModel):
    mobile: str
    password: str


class StatusNoteUpdate(BaseModel):
    status: Optional[str] = None
    admin_note: Optional[str] = None


class ProductUpsert(BaseModel):
    category_id: int
    name: str = Field(..., min_length=1, max_length=250)
    model_code: str = ""
    description: str = ""
    image_url: str = ""
    specs: List[str] = []
    brochure_url: str = ""
    is_popular: bool = False
    is_service_card: bool = False
    is_shop_featured: bool = False
    display_order: int = 0


class CategoryUpdate(BaseModel):
    name: Optional[str] = None
    short_title: Optional[str] = None
    tagline: Optional[str] = None
    description: Optional[str] = None
    hero_image: Optional[str] = None
    features: Optional[List[str]] = None
    specifications: Optional[List[str]] = None
    applications: Optional[List[str]] = None
    brochure_url: Optional[str] = None
    brochure_label: Optional[str] = None
    show_in_nav: Optional[bool] = None
    show_in_footer: Optional[bool] = None
    is_new: Optional[bool] = None
    display_order: Optional[int] = None


class SparePartUpsert(BaseModel):
    name: str = Field(..., min_length=1, max_length=250)
    group_name: str = "RO Spare Parts"
    image_url: str = ""
    description: str = ""
    display_order: int = 0


class GalleryUpsert(BaseModel):
    title: str = Field(..., min_length=1, max_length=250)
    item_type: str = "product"
    image_url: str = Field(..., min_length=1)
    display_order: int = 0


class DownloadUpsert(BaseModel):
    title: str = Field(..., min_length=1, max_length=250)
    category: str = "Brochure"
    file_url: str = Field(..., min_length=1)
    file_type: str = "PDF"
    description: str = ""
    display_order: int = 0


class CertificateUpsert(BaseModel):
    title: str = Field(..., min_length=1, max_length=250)
    issuer: str = ""
    image_url: str = Field(..., min_length=1)
    display_order: int = 0


class UploadImageRequest(BaseModel):
    filename: str
    data_base64: str


def _ser_product(p: Product) -> dict:
    return {
        "id": p.id,
        "category_id": p.category_id,
        "category_name": p.category.name if p.category else "",
        "category_slug": p.category.slug if p.category else "",
        "name": p.name,
        "model_code": p.model_code,
        "description": p.description,
        "image_url": p.image_url,
        "specs": json.loads(p.specs_json or "[]"),
        "brochure_url": p.brochure_url,
        "is_popular": p.is_popular,
        "is_service_card": p.is_service_card,
        "is_shop_featured": p.is_shop_featured,
        "display_order": p.display_order,
    }


def _ser_category(c: ProductCategory) -> dict:
    return {
        "id": c.id,
        "slug": c.slug,
        "name": c.name,
        "short_title": c.short_title,
        "tagline": c.tagline,
        "description": c.description,
        "hero_image": c.hero_image,
        "features": json.loads(c.features_json or "[]"),
        "specifications": json.loads(c.specifications_json or "[]"),
        "applications": json.loads(c.applications_json or "[]"),
        "brochure_url": c.brochure_url,
        "brochure_label": c.brochure_label,
        "show_in_nav": c.show_in_nav,
        "show_in_footer": c.show_in_footer,
        "is_new": c.is_new,
        "display_order": c.display_order,
    }


# ==================== AUTH ====================
@router.post("/login")
def admin_login(payload: LoginRequest):
    if not verify_admin_credentials(payload.mobile, payload.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid mobile number or password.",
        )
    token = create_admin_token(payload.mobile.strip())
    return {
        "token": token,
        "mobile": payload.mobile.strip(),
        "role": "admin",
    }


@router.get("/me")
def admin_me(mobile: str = Depends(require_admin)):
    return {"mobile": mobile, "role": "admin"}


# ==================== OVERVIEW ====================
@router.get("/overview")
def admin_overview(
    _admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    recent_inquiries = (
        db.query(Inquiry).order_by(Inquiry.created_at.desc()).limit(5).all()
    )
    recent_orders = (
        db.query(Order).order_by(Order.created_at.desc()).limit(5).all()
    )
    return {
        "stats": {
            "total_inquiries": db.query(Inquiry).count(),
            "new_inquiries": db.query(Inquiry).filter(Inquiry.status == "New").count(),
            "total_orders": db.query(Order).count(),
            "pending_orders": db.query(Order).filter(Order.status == "Pending").count(),
            "total_products": db.query(Product).count(),
            "total_categories": db.query(ProductCategory).count(),
            "total_spares": db.query(SparePart).count(),
            "total_gallery": db.query(GalleryItem).count(),
        },
        "recent_inquiries": [
            {
                "id": q.id,
                "name": q.name,
                "phone": q.phone,
                "email": q.email,
                "service": q.service,
                "status": q.status or "New",
                "created_at": q.created_at.isoformat(),
            }
            for q in recent_inquiries
        ],
        "recent_orders": [
            {
                "id": o.id,
                "order_ref": o.order_ref,
                "product_name": o.product_name,
                "quantity": o.quantity,
                "customer_name": o.customer_name,
                "phone": o.phone,
                "status": o.status,
                "created_at": o.created_at.isoformat(),
            }
            for o in recent_orders
        ],
    }


# ==================== IMAGE UPLOAD ====================
@router.post("/upload")
def upload_image(
    payload: UploadImageRequest,
    _admin: str = Depends(require_admin),
):
    ext = Path(payload.filename).suffix.lower()
    if ext not in ALLOWED_EXTS:
        raise HTTPException(
            status_code=400,
            detail="Only PNG, JPG, JPEG, WEBP, or GIF images are allowed.",
        )
    raw_b64 = payload.data_base64
    if "," in raw_b64:
        raw_b64 = raw_b64.split(",", 1)[1]
    try:
        binary = base64.b64decode(raw_b64, validate=True)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid image data.")
    if len(binary) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=400, detail="Image must be smaller than 5 MB.")

    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    safe_stem = re.sub(r"[^a-zA-Z0-9_-]", "", Path(payload.filename).stem)[:32] or "img"
    fname = f"{safe_stem}-{secrets.token_hex(5)}{ext}"
    (UPLOAD_DIR / fname).write_bytes(binary)
    return {"url": f"/uploads/{fname}", "filename": fname}


# ==================== INQUIRIES ====================
@router.get("/inquiries")
def list_inquiries(
    status_filter: Optional[str] = None,
    _admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    query = db.query(Inquiry)
    if status_filter and status_filter != "All":
        query = query.filter(Inquiry.status == status_filter)
    rows = query.order_by(Inquiry.created_at.desc()).all()
    return [
        {
            "id": q.id,
            "name": q.name,
            "email": q.email,
            "phone": q.phone,
            "service": q.service,
            "message": q.message,
            "source": q.source,
            "status": q.status or "New",
            "admin_note": q.admin_note or "",
            "created_at": q.created_at.isoformat(),
        }
        for q in rows
    ]


@router.patch("/inquiries/{inquiry_id}")
def update_inquiry(
    inquiry_id: int,
    payload: StatusNoteUpdate,
    _admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    row = db.query(Inquiry).filter(Inquiry.id == inquiry_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Inquiry not found.")
    if payload.status is not None:
        if payload.status not in INQUIRY_STATUSES:
            raise HTTPException(status_code=400, detail="Invalid inquiry status.")
        row.status = payload.status
    if payload.admin_note is not None:
        row.admin_note = payload.admin_note
    db.commit()
    db.refresh(row)
    return {"id": row.id, "status": row.status, "admin_note": row.admin_note}


@router.delete("/inquiries/{inquiry_id}")
def delete_inquiry(
    inquiry_id: int,
    _admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    row = db.query(Inquiry).filter(Inquiry.id == inquiry_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Inquiry not found.")
    db.delete(row)
    db.commit()
    return {"deleted": True, "id": inquiry_id}


# ==================== ORDERS ====================
@router.get("/orders")
def list_orders(
    status_filter: Optional[str] = None,
    _admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    query = db.query(Order)
    if status_filter and status_filter != "All":
        query = query.filter(Order.status == status_filter)
    rows = query.order_by(Order.created_at.desc()).all()
    return [
        {
            "id": o.id,
            "order_ref": o.order_ref,
            "product_id": o.product_id,
            "product_name": o.product_name,
            "model_code": o.model_code,
            "quantity": o.quantity,
            "customer_name": o.customer_name,
            "phone": o.phone,
            "email": o.email,
            "address": o.address,
            "notes": o.notes,
            "status": o.status,
            "admin_note": o.admin_note or "",
            "created_at": o.created_at.isoformat(),
        }
        for o in rows
    ]


@router.patch("/orders/{order_id}")
def update_order(
    order_id: int,
    payload: StatusNoteUpdate,
    _admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    row = db.query(Order).filter(Order.id == order_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Order not found.")
    if payload.status is not None:
        if payload.status not in ORDER_STATUSES:
            raise HTTPException(status_code=400, detail="Invalid order status.")
        row.status = payload.status
    if payload.admin_note is not None:
        row.admin_note = payload.admin_note
    db.commit()
    db.refresh(row)
    return {"id": row.id, "status": row.status, "admin_note": row.admin_note}


@router.delete("/orders/{order_id}")
def delete_order(
    order_id: int,
    _admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    row = db.query(Order).filter(Order.id == order_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Order not found.")
    db.delete(row)
    db.commit()
    return {"deleted": True, "id": order_id}


# ==================== PRODUCTS ====================
@router.get("/products")
def admin_list_products(
    _admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(Product)
        .options(joinedload(Product.category))
        .order_by(Product.category_id, Product.display_order, Product.id)
        .all()
    )
    return [_ser_product(p) for p in rows]


@router.post("/products", status_code=201)
def admin_create_product(
    payload: ProductUpsert,
    _admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    cat = db.query(ProductCategory).filter(ProductCategory.id == payload.category_id).first()
    if not cat:
        raise HTTPException(status_code=400, detail="Selected category not found.")
    p = Product(
        category_id=payload.category_id,
        name=payload.name.strip(),
        model_code=payload.model_code.strip(),
        description=payload.description.strip(),
        image_url=payload.image_url.strip(),
        specs_json=json.dumps([s.strip() for s in payload.specs if s.strip()]),
        brochure_url=payload.brochure_url.strip(),
        is_popular=payload.is_popular,
        is_service_card=payload.is_service_card,
        is_shop_featured=payload.is_shop_featured,
        display_order=payload.display_order,
    )
    db.add(p)
    db.commit()
    db.refresh(p)
    p = db.query(Product).options(joinedload(Product.category)).filter(Product.id == p.id).first()
    return _ser_product(p)


@router.put("/products/{product_id}")
def admin_update_product(
    product_id: int,
    payload: ProductUpsert,
    _admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    p = db.query(Product).filter(Product.id == product_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Product not found.")
    p.category_id = payload.category_id
    p.name = payload.name.strip()
    p.model_code = payload.model_code.strip()
    p.description = payload.description.strip()
    p.image_url = payload.image_url.strip()
    p.specs_json = json.dumps([s.strip() for s in payload.specs if s.strip()])
    p.brochure_url = payload.brochure_url.strip()
    p.is_popular = payload.is_popular
    p.is_service_card = payload.is_service_card
    p.is_shop_featured = payload.is_shop_featured
    p.display_order = payload.display_order
    db.commit()
    p = db.query(Product).options(joinedload(Product.category)).filter(Product.id == product_id).first()
    return _ser_product(p)


@router.delete("/products/{product_id}")
def admin_delete_product(
    product_id: int,
    _admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    p = db.query(Product).filter(Product.id == product_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Product not found.")
    db.delete(p)
    db.commit()
    return {"deleted": True, "id": product_id}


# ==================== CATEGORIES ====================
@router.get("/categories")
def admin_list_categories(
    _admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    rows = db.query(ProductCategory).order_by(ProductCategory.display_order, ProductCategory.id).all()
    return [_ser_category(c) for c in rows]


@router.put("/categories/{cat_id}")
def admin_update_category(
    cat_id: int,
    payload: CategoryUpdate,
    _admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    c = db.query(ProductCategory).filter(ProductCategory.id == cat_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Category not found.")
    for field in (
        "name",
        "short_title",
        "tagline",
        "description",
        "hero_image",
        "brochure_url",
        "brochure_label",
        "show_in_nav",
        "show_in_footer",
        "is_new",
        "display_order",
    ):
        val = getattr(payload, field)
        if val is not None:
            setattr(c, field, val.strip() if isinstance(val, str) else val)
    if payload.features is not None:
        c.features_json = json.dumps([x.strip() for x in payload.features if x.strip()])
    if payload.specifications is not None:
        c.specifications_json = json.dumps([x.strip() for x in payload.specifications if x.strip()])
    if payload.applications is not None:
        c.applications_json = json.dumps([x.strip() for x in payload.applications if x.strip()])
    db.commit()
    db.refresh(c)
    return _ser_category(c)


# ==================== SPARE PARTS ====================
@router.get("/spares")
def admin_list_spares(_admin: str = Depends(require_admin), db: Session = Depends(get_db)):
    rows = db.query(SparePart).order_by(SparePart.display_order, SparePart.id).all()
    return [
        {
            "id": s.id,
            "name": s.name,
            "group_name": s.group_name,
            "image_url": s.image_url,
            "description": s.description,
            "display_order": s.display_order,
        }
        for s in rows
    ]


@router.post("/spares", status_code=201)
def admin_create_spare(
    payload: SparePartUpsert,
    _admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    s = SparePart(**payload.model_dump())
    db.add(s)
    db.commit()
    db.refresh(s)
    return {
        "id": s.id,
        "name": s.name,
        "group_name": s.group_name,
        "image_url": s.image_url,
        "description": s.description,
        "display_order": s.display_order,
    }


@router.put("/spares/{spare_id}")
def admin_update_spare(
    spare_id: int,
    payload: SparePartUpsert,
    _admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    s = db.query(SparePart).filter(SparePart.id == spare_id).first()
    if not s:
        raise HTTPException(status_code=404, detail="Spare part not found.")
    for k, v in payload.model_dump().items():
        setattr(s, k, v)
    db.commit()
    db.refresh(s)
    return {
        "id": s.id,
        "name": s.name,
        "group_name": s.group_name,
        "image_url": s.image_url,
        "description": s.description,
        "display_order": s.display_order,
    }


@router.delete("/spares/{spare_id}")
def admin_delete_spare(
    spare_id: int,
    _admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    s = db.query(SparePart).filter(SparePart.id == spare_id).first()
    if not s:
        raise HTTPException(status_code=404, detail="Spare part not found.")
    db.delete(s)
    db.commit()
    return {"deleted": True, "id": spare_id}


# ==================== GALLERY ====================
@router.get("/gallery")
def admin_list_gallery(_admin: str = Depends(require_admin), db: Session = Depends(get_db)):
    rows = db.query(GalleryItem).order_by(GalleryItem.display_order, GalleryItem.id).all()
    return [
        {
            "id": g.id,
            "title": g.title,
            "item_type": g.item_type,
            "image_url": g.image_url,
            "display_order": g.display_order,
        }
        for g in rows
    ]


@router.post("/gallery", status_code=201)
def admin_create_gallery(
    payload: GalleryUpsert,
    _admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    g = GalleryItem(
        title=payload.title.strip(),
        item_type="installation" if payload.item_type == "installation" else "product",
        image_url=payload.image_url.strip(),
        display_order=payload.display_order,
    )
    db.add(g)
    db.commit()
    db.refresh(g)
    return {
        "id": g.id,
        "title": g.title,
        "item_type": g.item_type,
        "image_url": g.image_url,
        "display_order": g.display_order,
    }


@router.put("/gallery/{item_id}")
def admin_update_gallery(
    item_id: int,
    payload: GalleryUpsert,
    _admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    g = db.query(GalleryItem).filter(GalleryItem.id == item_id).first()
    if not g:
        raise HTTPException(status_code=404, detail="Gallery item not found.")
    g.title = payload.title.strip()
    g.item_type = "installation" if payload.item_type == "installation" else "product"
    g.image_url = payload.image_url.strip()
    g.display_order = payload.display_order
    db.commit()
    db.refresh(g)
    return {
        "id": g.id,
        "title": g.title,
        "item_type": g.item_type,
        "image_url": g.image_url,
        "display_order": g.display_order,
    }


@router.delete("/gallery/{item_id}")
def admin_delete_gallery(
    item_id: int,
    _admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    g = db.query(GalleryItem).filter(GalleryItem.id == item_id).first()
    if not g:
        raise HTTPException(status_code=404, detail="Gallery item not found.")
    db.delete(g)
    db.commit()
    return {"deleted": True, "id": item_id}


# ==================== DOWNLOADS ====================
@router.get("/downloads")
def admin_list_downloads(_admin: str = Depends(require_admin), db: Session = Depends(get_db)):
    rows = db.query(DownloadItem).order_by(DownloadItem.display_order, DownloadItem.id).all()
    return [
        {
            "id": d.id,
            "title": d.title,
            "category": d.category,
            "file_url": d.file_url,
            "file_type": d.file_type,
            "description": d.description,
            "display_order": d.display_order,
        }
        for d in rows
    ]


@router.post("/downloads", status_code=201)
def admin_create_download(
    payload: DownloadUpsert,
    _admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    d = DownloadItem(**payload.model_dump())
    db.add(d)
    db.commit()
    db.refresh(d)
    return {
        "id": d.id,
        "title": d.title,
        "category": d.category,
        "file_url": d.file_url,
        "file_type": d.file_type,
        "description": d.description,
        "display_order": d.display_order,
    }


@router.put("/downloads/{doc_id}")
def admin_update_download(
    doc_id: int,
    payload: DownloadUpsert,
    _admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    d = db.query(DownloadItem).filter(DownloadItem.id == doc_id).first()
    if not d:
        raise HTTPException(status_code=404, detail="Download item not found.")
    for k, v in payload.model_dump().items():
        setattr(d, k, v)
    db.commit()
    db.refresh(d)
    return {
        "id": d.id,
        "title": d.title,
        "category": d.category,
        "file_url": d.file_url,
        "file_type": d.file_type,
        "description": d.description,
        "display_order": d.display_order,
    }


@router.delete("/downloads/{doc_id}")
def admin_delete_download(
    doc_id: int,
    _admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    d = db.query(DownloadItem).filter(DownloadItem.id == doc_id).first()
    if not d:
        raise HTTPException(status_code=404, detail="Download item not found.")
    db.delete(d)
    db.commit()
    return {"deleted": True, "id": doc_id}


# ==================== CERTIFICATES ====================
@router.get("/certificates")
def admin_list_certificates(_admin: str = Depends(require_admin), db: Session = Depends(get_db)):
    rows = db.query(Certificate).order_by(Certificate.display_order, Certificate.id).all()
    return [
        {
            "id": c.id,
            "title": c.title,
            "issuer": c.issuer,
            "image_url": c.image_url,
            "display_order": c.display_order,
        }
        for c in rows
    ]


@router.post("/certificates", status_code=201)
def admin_create_certificate(
    payload: CertificateUpsert,
    _admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    c = Certificate(**payload.model_dump())
    db.add(c)
    db.commit()
    db.refresh(c)
    return {
        "id": c.id,
        "title": c.title,
        "issuer": c.issuer,
        "image_url": c.image_url,
        "display_order": c.display_order,
    }


@router.put("/certificates/{cert_id}")
def admin_update_certificate(
    cert_id: int,
    payload: CertificateUpsert,
    _admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    c = db.query(Certificate).filter(Certificate.id == cert_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Certificate not found.")
    for k, v in payload.model_dump().items():
        setattr(c, k, v)
    db.commit()
    db.refresh(c)
    return {
        "id": c.id,
        "title": c.title,
        "issuer": c.issuer,
        "image_url": c.image_url,
        "display_order": c.display_order,
    }


@router.delete("/certificates/{cert_id}")
def admin_delete_certificate(
    cert_id: int,
    _admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    c = db.query(Certificate).filter(Certificate.id == cert_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Certificate not found.")
    db.delete(c)
    db.commit()
    return {"deleted": True, "id": cert_id}


# ==================== SITE SETTINGS ====================
@router.get("/settings")
def admin_get_settings(_admin: str = Depends(require_admin), db: Session = Depends(get_db)):
    return get_editable_settings(db)


@router.put("/settings")
def admin_update_settings(
    payload: Dict[str, Any],
    _admin: str = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return update_settings(db, payload)
