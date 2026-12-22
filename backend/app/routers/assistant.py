import json
import os
import re
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..models import Certificate, DownloadItem, Product, ProductCategory, SparePart
from ..seed import SITE_INFO

router = APIRouter(prefix="/api/chat", tags=["assistant"])

STARTER_QUESTIONS = [
    "Which RO plant capacity is best for my office or school?",
    "What water purifiers do you offer for home use?",
    "How can I solve hard water scaling in my pipes?",
    "Where is Baron Techno Products located and what are your hours?",
    "How do I request a quotation or buy RO spare parts?",
]


class ChatTurn(BaseModel):
    role: str = "user"
    text: str = ""


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    history: List[ChatTurn] = []
    interaction_id: Optional[str] = None


class ChatResponse(BaseModel):
    reply: str
    mode: str  # "gemini" | "local_kb"
    model: str
    interaction_id: Optional[str] = None
    suggested_links: List[dict] = []


def _get_api_key() -> str:
    return (os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY") or "").strip()


def _get_model_name() -> str:
    return (os.getenv("GEMINI_MODEL") or "gemini-4-hydrogen").strip()


def _has_live_gemini() -> bool:
    key = _get_api_key()
    if not key or key == "your_gemini_api_key_here":
        return False
    try:
        from google import genai  # noqa: F401
        return True
    except ImportError:
        return False


def _build_system_instruction(db: Session) -> str:
    categories = (
        db.query(ProductCategory)
        .options(joinedload(ProductCategory.products))
        .order_by(ProductCategory.display_order)
        .all()
    )
    spares = db.query(SparePart).order_by(SparePart.display_order).all()
    certs = db.query(Certificate).order_by(Certificate.display_order).all()
    downloads = db.query(DownloadItem).order_by(DownloadItem.display_order).all()

    cat_lines = []
    for c in categories:
        models = ", ".join(
            f"{p.name} ({p.model_code})" if p.model_code else p.name
            for p in sorted(c.products, key=lambda x: x.display_order)
        )
        line = f"- {c.name} [/products/{c.slug}]: {c.tagline}"
        if models:
            line += f" Models: {models}."
        cat_lines.append(line)

    spare_names = ", ".join(s.name for s in spares)
    cert_names = ", ".join(f"{ct.title} ({ct.issuer})" for ct in certs)
    dl_names = ", ".join(d.title for d in downloads)

    return (
        f"You are Baron AI, the friendly and knowledgeable customer support assistant for "
        f"{SITE_INFO['company_name']} ({SITE_INFO['tagline']}), founded in {SITE_INFO['founded_year']} "
        f"in Hyderabad, Telangana, India under proprietor {SITE_INFO['proprietor']}.\n"
        f"Brand trademark: {SITE_INFO['trademark']}.\n"
        f"Markets served: Across India and international clients in South Africa, Malaysia, and Nepal.\n"
        f"Office Address: {SITE_INFO['address']}\n"
        f"Mobile / Sales: {SITE_INFO['phone_mobile']} | Office Phone: {SITE_INFO['phone_office']}\n"
        f"Email: {SITE_INFO['email']} (Alternate: {SITE_INFO['email_alt']})\n"
        f"Business Hours: {SITE_INFO['hours']}\n\n"
        f"PRODUCT CATALOG:\n" + "\n".join(cat_lines) + "\n\n"
        f"RO SPARE PARTS (/ro-spare-parts): {spare_names}\n\n"
        f"CERTIFICATIONS (/about): {cert_names}\n\n"
        f"DOWNLOADABLE BROCHURES (/downloads): {dl_names}\n\n"
        "GUIDELINES:\n"
        "1. Answer customer questions accurately, warmly, and concisely using the facts above.\n"
        "2. Do NOT invent exact INR prices, discounts, GST/CIN numbers, or warranties that are not listed — "
        "invite the customer to request a tailored quotation via the Contact page (/contact) or call "
        f"{SITE_INFO['phone_mobile']} / {SITE_INFO['phone_office']}.\n"
        "3. Use clean bullet points and bold key product names where helpful.\n"
        "4. Always mention relevant product categories or website pages (like /products/commercial-water-purifier, "
        "/ro-spare-parts, /downloads, /contact) when useful.\n"
        "5. For non-business general water questions (like TDS, RO vs UV, hard water scaling), give helpful "
        "practical guidance connected back to suitable BARON™ solutions."
    )


def _match_links(message: str, db: Session) -> List[dict]:
    msg = message.lower()
    links = []
    if any(k in msg for k in ["quote", "price", "cost", "buy", "contact", "address", "location", "hour", "phone", "call", "email"]):
        links.append({"label": "Contact & Quote", "to": "/contact"})
    if any(k in msg for k in ["spare", "membrane", "pump", "filter bag", "tds meter", "valve", "chemical", "housing"]):
        links.append({"label": "RO Spare Parts", "to": "/ro-spare-parts"})
    if any(k in msg for k in ["brochure", "pdf", "download", "catalog", "spec"]):
        links.append({"label": "Downloads", "to": "/downloads"})
    if any(k in msg for k in ["install", "gallery", "photo", "image"]):
        links.append({"label": "View Gallery", "to": "/gallery"})
    if any(k in msg for k in ["hard water", "scale", "scaling", "softener", "conditioner"]):
        links.extend([
            {"label": "Water Softeners", "to": "/products/water-softeners"},
            {"label": "Catalytic Conditioner", "to": "/products/catalytic-water-conditioner"},
            {"label": "Electronic Conditioner", "to": "/products/electronic-water-conditioner"},
        ])
    if any(k in msg for k in ["office", "school", "college", "hospital", "restaurant", "commercial", "lph", "capacity"]):
        links.append({"label": "Commercial RO Plant", "to": "/products/commercial-water-purifier"})
    if any(k in msg for k in ["home", "domestic", "kitchen", "dolphin", "undersink"]):
        links.append({"label": "Domestic Purifiers", "to": "/products/domestic-water-purifiers"})
    if any(k in msg for k in ["alkaline", "ionizer", "ph", "ja-"]):
        links.append({"label": "Alkaline Ionizer", "to": "/products/alkaline-water-ionizer"})
    if any(k in msg for k in ["industrial", "factory", "bottling"]):
        links.append({"label": "Industrial RO Plant", "to": "/products/industrial-ro-plant"})
    if any(k in msg for k in ["solar"]):
        links.append({"label": "Solar Water Heater", "to": "/products/solar-water-heater"})
    if any(k in msg for k in ["bell"]):
        links.append({"label": "School Bell Timer", "to": "/products/school-bell-timer"})
    if any(k in msg for k in ["street light"]):
        links.append({"label": "Street Light Timer", "to": "/products/street-light-timer"})
    if any(k in msg for k in ["level", "wireless", "motor", "tank overflow"]):
        links.append({"label": "Water Level Controller", "to": "/products/water-level-controller"})
    if any(k in msg for k in ["ac power", "power saver"]):
        links.append({"label": "AC Power Saver", "to": "/products/ac-power-saver"})
    if any(k in msg for k in ["chiller", "cooler", "storage tank", "raw water tank"]):
        links.append({"label": "Other Products", "to": "/products/other-products"})

    stop_words = {"water", "plant", "plants", "products", "other", "purifier", "purifiers", "system", "device"}
    cats = db.query(ProductCategory).all()
    for c in cats:
        tokens = [
            t for t in re.split(r"[^a-z0-9]+", c.name.lower())
            if len(t) > 3 and t not in stop_words
        ]
        if tokens and any(t in msg for t in tokens):
            links.append({"label": c.short_title, "to": f"/products/{c.slug}"})

    # Deduplicate preserving order, max 3
    seen = set()
    uniq = []
    for l in links:
        if l["to"] not in seen:
            seen.add(l["to"])
            uniq.append(l)
        if len(uniq) == 3:
            break
    return uniq


def _local_kb_reply(message: str, db: Session) -> str:
    q = message.lower()

    if any(k in q for k in ["where", "address", "location", "secunderabad", "hyderabad", "hour", "open", "time", "timing", "phone", "number", "call", "email", "contact", "amarnath"]):
        return (
            f"You can reach **Baron Techno Products** at:\n"
            f"• **Address:** {SITE_INFO['address']}\n"
            f"• **Sales Mobile:** {SITE_INFO['phone_mobile']}\n"
            f"• **Office Phone:** {SITE_INFO['phone_office']}\n"
            f"• **Email:** {SITE_INFO['email']}\n"
            f"• **Hours:** {SITE_INFO['hours']}\n"
            f"• **Proprietor:** {SITE_INFO['proprietor']}\n\n"
            f"Feel free to visit our **Contact** page to send an inquiry or request a callback."
        )

    if any(k in q for k in ["capacity", "office", "school", "college", "hospital", "restaurant", "apartment", "commercial", "lph"]):
        return (
            "Here is a quick guide to choosing a **BARON™ Commercial RO Plant** capacity:\n"
            "• **50 LPH** — Small offices, clinics, cafes & showrooms\n"
            "• **100 LPH** — Restaurants, hostels & mid-size offices\n"
            "• **250 LPH** — Schools, apartments & commercial kitchens\n"
            "• **500 LPH** — Colleges, factories & community spaces\n"
            "• **1000 – 5000 LPH** — Hospitals, large townships & bottling/industrial facilities\n\n"
            "Available in powder-coated MS and hygienic **SS 304** frames. For exact sizing based on your raw water TDS and daily usage, request a free quotation!"
        )

    if any(k in q for k in ["home", "domestic", "family", "kitchen", "undersink", "dolphin", "uv", "non electric"]):
        return (
            "For home drinking water, we offer these **BARON™ Domestic Water Purifiers**:\n"
            "• **Aqua Glory / B-Aqua RO** — Sleek multi-stage RO + UV + TDS controller systems\n"
            "• **Dolphin Model** — Classic transparent tank RO purifier, easy to service\n"
            "• **Domestic RO - Undersink** — Hidden under-the-counter fit for modular kitchens\n"
            "• **Non-Electrical Ultimate Purifier** — Zero-electricity purification for low-TDS municipal water\n"
            "• **Domestic UV Purifier** — Ideal for soft water while keeping natural minerals\n"
            "• **Domestic RO 50 LPH** — High-flow unit for large villas & joint families\n\n"
            "We also offer **Alkaline Water Ionizers** (JA-103 to JA-2000) for pH-balanced hydration."
        )

    if any(k in q for k in ["hard water", "scale", "scaling", "softener", "conditioner", "hair", "pipe", "borewell", "salt"]):
        return (
            "To stop hard water scaling on taps, pipes, geysers, and appliances, Baron Techno Products offers 3 solutions:\n"
            "• **Water Softeners (Manual & Automatic):** Ion-exchange resin systems (500–10,000+ LPH) that remove calcium and magnesium hardness.\n"
            "• **Catalytic Water Conditioner:** Salt-free, chemical-free, electricity-free inline alloy conditioner that prevents scale.\n"
            "• **Electronic / Electrostatic Water Conditioner:** Non-invasive wrap-around descaling system — no pipe cutting required!\n\n"
            "Tell us your pipe size or daily water consumption and we'll recommend the best match."
        )

    if any(k in q for k in ["spare", "membrane", "pump", "chemical", "valve", "filter bag", "jumbo", "tds", "chiller", "cooler", "tank"]):
        return (
            "We stock **29+ genuine RO spare parts & accessories**, including:\n"
            "• Domestic & Commercial RO Membranes, Housings & Cleaning Chemicals\n"
            "• High Pressure, Raw Water, Dosing, CRI & BNQS GPD Pumps\n"
            "• Jumbo Filter Bags/Sets, Multiport Valves (Manual & Automatic), Control Panels & UV Sets\n"
            "• TDS Meters, Flow Meters, Pressure Gauges & Coin Machines\n"
            "• Online Water Chillers (2 TR & 5 TR), Raw Water Tanks, SS Storage Tanks & SS Water Coolers\n\n"
            "Browse the **Spare Parts** page to search all components and request wholesale or retail pricing."
        )

    if any(k in q for k in ["quote", "quotation", "price", "cost", "pricing", "buy", "order", "shop"]):
        return (
            "Pricing depends on your required capacity, feed water TDS, and material preference (MS vs SS 304). To get an exact factory quotation:\n"
            "• Submit the form on our **Contact** page with your requirement\n"
            f"• Call Sales directly at **{SITE_INFO['phone_mobile']}** or Office at **{SITE_INFO['phone_office']}**\n"
            f"• Email **{SITE_INFO['email']}**\n\n"
            "You can also download specification PDFs for 50–1000 LPH plants, softeners, and timers from our **Downloads** page."
        )

    if any(k in q for k in ["timer", "school bell", "street light", "controller", "level", "wireless", "solar", "ac power", "power saver"]):
        return (
            "Beyond water purification, **BARON™** manufactures reliable automation & energy-saving devices:\n"
            "• **Water Level Controllers:** Alarm, Single-Phase, 3-Phase & Wireless RF models\n"
            "• **Automatic School Bell Timer:** Programmable digital bell schedules with battery backup\n"
            "• **Automatic Street Light Timer:** Automated outdoor lighting control\n"
            "• **Solar Water Heaters:** ETC vacuum-tube systems (100–500 LPD & custom)\n"
            "• **AC Power Saver:** Duty-cycle optimization for split & window ACs"
        )

    if any(k in q for k in ["alkaline", "ionizer", "ph", "ja-"]):
        return (
            "We offer the **BARON™ Alkaline Water Ionizer** range — models **JA-103, JA-303, JA-503, JA-703, and JA-2000**. "
            "They feature platinum-coated titanium electrode plates, adjustable pH settings, built-in pre-filtration, and auto-cleaning cycles for homes and wellness spaces."
        )

    if any(k in q for k in ["certif", "iso", "msme", "ce", "iec", "about", "founded", "export", "country"]):
        return (
            "**Baron Techno Products** was founded in **2002** in Hyderabad, Telangana by **Mr. Amarnath**.\n"
            "• Certifications: **ISO 9001:2015, CE, IEC, Commercial Tax Registration, MSME Award & MSME Registration**\n"
            "• Clients served across **India, South Africa, Malaysia, and Nepal**\n"
            "Visit the **About** page to view all 6 certificates and our company profile."
        )

    if any(k in q for k in ["hi", "hello", "hey", "namaste", "good morning", "good afternoon", "good evening"]):
        return (
            "Hello! Welcome to **Baron Techno Products**. I'm **Baron AI**, here to help you explore "
            "our Domestic, Commercial & Industrial RO Plants, Water Softeners, Controllers, Spare Parts, and quotations. "
            "What can I help you with today?"
        )

    # Search DB products/categories as a dynamic catch-all
    cats = db.query(ProductCategory).all()
    matches = [c for c in cats if any(w in c.name.lower() or w in c.description.lower() for w in q.split() if len(w) > 3)]
    if matches:
        bullets = "\n".join(f"• **{m.name}** — {m.tagline}" for m in matches[:4])
        return (
            f"Here are the most relevant **BARON™** solutions for your query:\n{bullets}\n\n"
            f"Would you like specifications, a brochure, or a quotation? You can also call **{SITE_INFO['phone_mobile']}**."
        )

    return (
        "Thank you for your question! At **Baron Techno Products** (Hyderabad, Est. 2002), we manufacture "
        "Domestic/Commercial/Industrial RO Plants, Water Softeners, Water Conditioners, Water Level Controllers, "
        "School Bell & Street Light Timers, Solar Water Heaters, AC Power Savers, and RO Spare Parts.\n\n"
        f"For detailed technical advice or a custom quote, please call **{SITE_INFO['phone_mobile']}** / "
        f"**{SITE_INFO['phone_office']}** or send your inquiry via the **Contact** page."
    )


@router.get("/suggestions")
def get_chat_suggestions():
    live = _has_live_gemini()
    return {
        "suggestions": STARTER_QUESTIONS,
        "mode": "gemini" if live else "local_kb",
        "model": _get_model_name() if live else "baron-kb-assistant",
    }


@router.post("", response_model=ChatResponse)
def chat_with_assistant(payload: ChatRequest, db: Session = Depends(get_db)):
    user_msg = payload.message.strip()
    if not user_msg:
        raise HTTPException(status_code=400, detail="Message cannot be empty.")

    links = _match_links(user_msg, db)

    if _has_live_gemini():
        try:
            from google import genai

            client = genai.Client(api_key=_get_api_key())
            system_instruction = _build_system_instruction(db)
            model_name = _get_model_name()

            kwargs = {
                "model": model_name,
                "input": user_msg,
                "system_instruction": system_instruction,
            }
            if payload.interaction_id:
                kwargs["previous_interaction_id"] = payload.interaction_id

            interaction = client.interactions.create(**kwargs)
            reply_text = (interaction.output_text or "").strip()
            if reply_text:
                return ChatResponse(
                    reply=reply_text,
                    mode="gemini",
                    model=model_name,
                    interaction_id=getattr(interaction, "id", None),
                    suggested_links=links,
                )
        except Exception:
            # Gracefully fall back if key is invalid, quota exceeded, or offline
            pass

    fallback = _local_kb_reply(user_msg, db)
    return ChatResponse(
        reply=fallback,
        mode="local_kb",
        model="baron-kb-assistant",
        interaction_id=None,
        suggested_links=links,
    )
