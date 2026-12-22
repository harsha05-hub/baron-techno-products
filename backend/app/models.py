from datetime import datetime, timezone
from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from .database import Base


class ProductCategory(Base):
    __tablename__ = "product_categories"

    id = Column(Integer, primary_key=True, index=True)
    slug = Column(String(120), unique=True, index=True, nullable=False)
    name = Column(String(200), nullable=False)
    short_title = Column(String(160), nullable=False)
    tagline = Column(String(300), default="")
    description = Column(Text, default="")
    hero_image = Column(String(500), default="")
    features_json = Column(Text, default="[]")
    specifications_json = Column(Text, default="[]")
    applications_json = Column(Text, default="[]")
    brochure_url = Column(String(500), default="")
    brochure_label = Column(String(200), default="")
    show_in_nav = Column(Boolean, default=False)
    show_in_footer = Column(Boolean, default=False)
    is_new = Column(Boolean, default=False)
    display_order = Column(Integer, default=0)

    products = relationship("Product", back_populates="category", cascade="all, delete-orphan")


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    category_id = Column(Integer, ForeignKey("product_categories.id"), nullable=False, index=True)
    name = Column(String(250), nullable=False)
    model_code = Column(String(120), default="")
    description = Column(Text, default="")
    image_url = Column(String(500), default="")
    specs_json = Column(Text, default="[]")
    brochure_url = Column(String(500), default="")
    is_popular = Column(Boolean, default=False)
    is_service_card = Column(Boolean, default=False)
    is_shop_featured = Column(Boolean, default=False)
    display_order = Column(Integer, default=0)

    category = relationship("ProductCategory", back_populates="products")


class SparePart(Base):
    __tablename__ = "spare_parts"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(250), nullable=False)
    group_name = Column(String(120), default="RO Spare Parts")
    image_url = Column(String(500), default="")
    description = Column(Text, default="")
    display_order = Column(Integer, default=0)


class GalleryItem(Base):
    __tablename__ = "gallery_items"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(250), nullable=False)
    item_type = Column(String(50), nullable=False, index=True)  # "product" | "installation"
    image_url = Column(String(500), nullable=False)
    display_order = Column(Integer, default=0)


class DownloadItem(Base):
    __tablename__ = "download_items"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(250), nullable=False)
    category = Column(String(120), default="Brochure")
    file_url = Column(String(500), nullable=False)
    file_type = Column(String(20), default="PDF")
    description = Column(Text, default="")
    display_order = Column(Integer, default=0)


class Certificate(Base):
    __tablename__ = "certificates"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(250), nullable=False)
    issuer = Column(String(250), default="")
    image_url = Column(String(500), nullable=False)
    display_order = Column(Integer, default=0)


class Inquiry(Base):
    __tablename__ = "inquiries"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    email = Column(String(200), nullable=False)
    phone = Column(String(50), default="")
    service = Column(String(200), default="")
    message = Column(Text, nullable=False)
    source = Column(String(80), default="contact")
    status = Column(String(40), default="New")
    admin_note = Column(Text, default="")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    order_ref = Column(String(40), unique=True, index=True, nullable=False)
    product_id = Column(Integer, ForeignKey("products.id", ondelete="SET NULL"), nullable=True)
    product_name = Column(String(250), nullable=False)
    model_code = Column(String(120), default="")
    quantity = Column(Integer, default=1, nullable=False)
    customer_name = Column(String(200), nullable=False)
    phone = Column(String(50), nullable=False)
    email = Column(String(200), default="")
    address = Column(Text, nullable=False)
    notes = Column(Text, default="")
    status = Column(String(40), default="Pending", nullable=False)
    admin_note = Column(Text, default="")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)


class SiteSetting(Base):
    __tablename__ = "site_settings"

    key = Column(String(120), primary_key=True, index=True)
    value_json = Column(Text, nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))
