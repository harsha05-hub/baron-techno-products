"""Optional helper script to mirror images & PDFs from barontechnoproducts.in locally.
Run this on a machine with internet access from inside btp/backend/:
    python download_assets.py
"""
import urllib.parse
import urllib.request
from pathlib import Path

from app.database import SessionLocal
from app.models import Certificate, DownloadItem, GalleryItem, Product, ProductCategory, SparePart
from app.seed import SITE_INFO

BASE = "https://barontechnoproducts.in/image/"
OUT_DIR = Path(__file__).resolve().parent.parent / "frontend" / "public" / "media"


def collect_urls():
    urls = {
        SITE_INFO["logo_url"],
        SITE_INFO["footer_logo_url"],
        SITE_INFO["hero_image_url"],
        SITE_INFO["services_bg_url"],
        SITE_INFO["mid_banner_bg_url"],
    }
    db = SessionLocal()
    try:
        for model, field in [
            (ProductCategory, "hero_image"),
            (ProductCategory, "brochure_url"),
            (Product, "image_url"),
            (Product, "brochure_url"),
            (SparePart, "image_url"),
            (GalleryItem, "image_url"),
            (DownloadItem, "file_url"),
            (Certificate, "image_url"),
        ]:
            for row in db.query(model).all():
                val = getattr(row, field, "") or ""
                if val.startswith(BASE):
                    urls.add(val)
    finally:
        db.close()
    return sorted(urls)


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for url in collect_urls():
        rel = url[len(BASE):]
        dest = OUT_DIR / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        if dest.exists():
            continue
        encoded = BASE + urllib.parse.quote(rel)
        try:
            urllib.request.urlretrieve(encoded, dest)
            print(f"Downloaded: {rel}")
        except Exception as exc:
            print(f"Skipped ({exc}): {rel}")


if __name__ == "__main__":
    main()
