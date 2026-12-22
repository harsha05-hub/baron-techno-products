import json
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..models import (
    Certificate,
    DownloadItem,
    GalleryItem,
    Product,
    ProductCategory,
    SparePart,
)
from ..schemas import (
    CategoryDetailOut,
    CategorySummaryOut,
    CertificateOut,
    DownloadItemOut,
    GalleryItemOut,
    ProductOut,
    SparePartOut,
)
from ..settings_store import get_effective_site_info

router = APIRouter(prefix="/api", tags=["catalog"])


def _serialize_product(p: Product) -> ProductOut:
    return ProductOut(
        id=p.id,
        category_id=p.category_id,
        category_slug=p.category.slug if p.category else None,
        name=p.name,
        model_code=p.model_code,
        description=p.description,
        image_url=p.image_url,
        specs=json.loads(p.specs_json or "[]"),
        brochure_url=p.brochure_url,
        is_popular=p.is_popular,
        is_service_card=p.is_service_card,
        is_shop_featured=p.is_shop_featured,
    )


@router.get("/site")
def get_site_info(db: Session = Depends(get_db)):
    categories = (
        db.query(ProductCategory)
        .order_by(ProductCategory.display_order, ProductCategory.id)
        .all()
    )
    nav_categories = [
        CategorySummaryOut.model_validate(c).model_dump()
        for c in categories
        if c.show_in_nav
    ]
    footer_categories = [
        CategorySummaryOut.model_validate(c).model_dump()
        for c in categories
        if c.show_in_footer
    ]
    return {
        **get_effective_site_info(db),
        "nav_categories": nav_categories,
        "footer_categories": footer_categories,
    }


@router.get("/about")
def get_about_info(db: Session = Depends(get_db)):
    certs = (
        db.query(Certificate)
        .order_by(Certificate.display_order, Certificate.id)
        .all()
    )
    return {
        **get_effective_site_info(db)["about"],
        "certificates": [CertificateOut.model_validate(c).model_dump() for c in certs],
    }


@router.get("/home")
def get_home_data(db: Session = Depends(get_db)):
    popular = (
        db.query(Product)
        .options(joinedload(Product.category))
        .filter(Product.is_popular.is_(True))
        .order_by(Product.display_order, Product.id)
        .all()
    )
    nav_categories = (
        db.query(ProductCategory)
        .filter(ProductCategory.show_in_nav.is_(True))
        .order_by(ProductCategory.display_order, ProductCategory.id)
        .all()
    )
    service_cards = [
        {
            "title": "Commercial RO Plant",
            "slug": "commercial-water-purifier",
            "image_url": f"https://barontechnoproducts.in/image/Commercial-Ro.jpg",
            "summary": "50 LPH to 5000 LPH Commercial RO Plants engineered for offices, schools, restaurants, and apartments.",
        },
        {
            "title": "Domestic Water Purifiers",
            "slug": "domestic-water-purifiers",
            "image_url": f"https://barontechnoproducts.in/image/AQUA-Glory.jpg",
            "summary": "Multi-stage RO, UV, and non-electrical home purifiers built for pure, healthy drinking water.",
        },
        {
            "title": "Industrial RO Plant",
            "slug": "industrial-ro-plant",
            "image_url": f"https://barontechnoproducts.in/image/Industrial-Ro.jpg",
            "summary": "Heavy-duty high-capacity RO water treatment plants for factories, hospitals, and institutions.",
        },
        {
            "title": "Membrane Cleaning Chemical",
            "slug": "ro-spare-parts",
            "image_url": f"https://barontechnoproducts.in/image/membrane-cleaning.jpg",
            "summary": "Antiscalant and CIP membrane cleaning chemicals to restore flow rate and extend RO membrane life.",
        },
    ]
    why_choose_us = [
        {
            "title": "Reliability & Expertise",
            "description": (
                "At BARON TECHNO PRODUCTS, we value our customer's time and comfort more than anything else. "
                "So we place utmost emphasis on providing on-time and reliable service to our customers."
            ),
        },
        {
            "title": "Quality Assurance",
            "description": (
                "Quality of products is something which plays a vital role in the survival of a firm in the industry. "
                "This is the reason we have appointed a specialized team of quality controllers."
            ),
        },
        {
            "title": "On-Site Support",
            "description": (
                "Our professionals perfectly utilize the installed machines to manufacture water purifier systems "
                "as per the requirements of our clients, backed by continuous on-site technical support."
            ),
        },
    ]
    return {
        "portfolio": [CategorySummaryOut.model_validate(c).model_dump() for c in nav_categories],
        "service_cards": service_cards,
        "why_choose_us": why_choose_us,
        "popular_products": [_serialize_product(p).model_dump() for p in popular],
    }


@router.get("/categories", response_model=List[CategorySummaryOut])
def list_categories(db: Session = Depends(get_db)):
    return (
        db.query(ProductCategory)
        .order_by(ProductCategory.display_order, ProductCategory.id)
        .all()
    )


@router.get("/categories/{slug}", response_model=CategoryDetailOut)
def get_category(slug: str, db: Session = Depends(get_db)):
    cat = (
        db.query(ProductCategory)
        .options(joinedload(ProductCategory.products))
        .filter(ProductCategory.slug == slug)
        .first()
    )
    if not cat:
        raise HTTPException(status_code=404, detail="Product category not found")
    ordered_products = sorted(cat.products, key=lambda x: (x.display_order, x.id))
    return CategoryDetailOut(
        id=cat.id,
        slug=cat.slug,
        name=cat.name,
        short_title=cat.short_title,
        tagline=cat.tagline,
        description=cat.description,
        hero_image=cat.hero_image,
        features=json.loads(cat.features_json or "[]"),
        specifications=json.loads(cat.specifications_json or "[]"),
        applications=json.loads(cat.applications_json or "[]"),
        brochure_url=cat.brochure_url,
        brochure_label=cat.brochure_label,
        show_in_nav=cat.show_in_nav,
        show_in_footer=cat.show_in_footer,
        is_new=cat.is_new,
        display_order=cat.display_order,
        products=[_serialize_product(p) for p in ordered_products],
    )


@router.get("/products", response_model=List[ProductOut])
def list_products(
    popular: Optional[bool] = Query(default=None),
    shop_featured: Optional[bool] = Query(default=None),
    category_slug: Optional[str] = Query(default=None),
    q: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(Product).options(joinedload(Product.category))
    if popular is not None:
        query = query.filter(Product.is_popular.is_(popular))
    if shop_featured is not None:
        query = query.filter(Product.is_shop_featured.is_(shop_featured))
    if category_slug:
        query = query.join(ProductCategory).filter(ProductCategory.slug == category_slug)
    if q:
        like = f"%{q.strip()}%"
        query = query.filter(Product.name.ilike(like) | Product.description.ilike(like))
    items = query.order_by(Product.display_order, Product.id).all()
    return [_serialize_product(p) for p in items]


@router.get("/spares", response_model=List[SparePartOut])
def list_spares(
    group: Optional[str] = Query(default=None),
    q: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(SparePart)
    if group and group != "All":
        query = query.filter(SparePart.group_name == group)
    if q:
        query = query.filter(SparePart.name.ilike(f"%{q.strip()}%"))
    return query.order_by(SparePart.display_order, SparePart.id).all()


@router.get("/gallery", response_model=List[GalleryItemOut])
def list_gallery(
    item_type: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(GalleryItem)
    if item_type in ("product", "installation"):
        query = query.filter(GalleryItem.item_type == item_type)
    return query.order_by(GalleryItem.display_order, GalleryItem.id).all()


@router.get("/downloads", response_model=List[DownloadItemOut])
def list_downloads(db: Session = Depends(get_db)):
    return (
        db.query(DownloadItem)
        .order_by(DownloadItem.display_order, DownloadItem.id)
        .all()
    )


@router.get("/certificates", response_model=List[CertificateOut])
def list_certificates(db: Session = Depends(get_db)):
    return (
        db.query(Certificate)
        .order_by(Certificate.display_order, Certificate.id)
        .all()
    )
