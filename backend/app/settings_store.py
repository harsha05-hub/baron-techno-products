import json
from typing import Any, Dict
from sqlalchemy.orm import Session

from .models import SiteSetting
from .seed import SITE_INFO

EDITABLE_SETTING_KEYS = [
    "company_name",
    "short_name",
    "tagline",
    "trademark",
    "proprietor",
    "phone_mobile",
    "phone_mobile_display",
    "phone_office",
    "phone_office_display",
    "email",
    "email_alt",
    "address",
    "address_footer",
    "hours",
    "logo_url",
    "footer_logo_url",
    "hero_image_url",
    "services_bg_url",
    "mid_banner_bg_url",
    "maps_embed_url",
    "footer_summary",
    "socials",
]


def get_effective_site_info(db: Session) -> Dict[str, Any]:
    merged = json.loads(json.dumps(SITE_INFO))
    rows = db.query(SiteSetting).all()
    for row in rows:
        try:
            merged[row.key] = json.loads(row.value_json)
        except Exception:
            pass
    return merged


def get_editable_settings(db: Session) -> Dict[str, Any]:
    effective = get_effective_site_info(db)
    return {k: effective.get(k) for k in EDITABLE_SETTING_KEYS}


def update_settings(db: Session, updates: Dict[str, Any]) -> Dict[str, Any]:
    for key, val in updates.items():
        if key not in EDITABLE_SETTING_KEYS:
            continue
        encoded = json.dumps(val)
        row = db.query(SiteSetting).filter(SiteSetting.key == key).first()
        if row:
            row.value_json = encoded
        else:
            db.add(SiteSetting(key=key, value_json=encoded))
    db.commit()
    return get_editable_settings(db)
