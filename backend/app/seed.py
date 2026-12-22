import json
from sqlalchemy.orm import Session

from .models import (
    Certificate,
    DownloadItem,
    GalleryItem,
    Product,
    ProductCategory,
    SparePart,
)

BASE_IMG = "https://barontechnoproducts.in/image"

SITE_INFO = {
    "company_name": "Baron Techno Products",
    "short_name": "BARON TECHNO PRODUCTS",
    "tagline": "An ISO 9001 : 2015 Certified Company",
    "trademark": "BARON™",
    "founded_year": 2002,
    "proprietor": "Mr. Amarnath",
    "phone_mobile": "+91-7097212013",
    "phone_mobile_display": "07097212013",
    "phone_office": "+91-9246850892",
    "phone_office_display": "09246850892",
    "email": "barontechnoproducts@gmail.com",
    "email_alt": "info@barontechnoproducts.in",
    "address": "Cottage No-1, Shop No: 6-7-88, 1st Floor, RP Road, Beside Kings Darbar, Near Bible House, Secunderabad - Hyderabad, 500003, Telangana, India.",
    "address_footer": "#26-B, Bansilalpet, RP Road, Secunderabad, Telangana 500003, India.",
    "hours": "Monday - Saturday: 8AM - 7PM",
    "logo_url": f"{BASE_IMG}/Baron-logo.png",
    "footer_logo_url": f"{BASE_IMG}/footer-log.png",
    "hero_image_url": f"{BASE_IMG}/commercial-ro-01.jpg",
    "services_bg_url": f"{BASE_IMG}/plx-light-mine.jpg",
    "mid_banner_bg_url": f"{BASE_IMG}/home-background.png",
    "maps_embed_url": "https://www.google.com/maps?q=Baron+Techno+Products+Ranigunj+Secunderabad+Hyderabad+500003&output=embed",
    "footer_summary": (
        "Based at Hyderabad-Telangana (India), BARON TECHNO PRODUCTS was founded in the year 2002. "
        "Our major products include Domestic Water Purifier, Commercial Water Purifier, Industrial RO Plants, "
        "Commercial RO Plants, SS RO Water Plants, Water Tank Filter, Water Level Controller, Catalytic Water Conditioner, "
        "Electronic Water Conditioner, Online Water Chiller, School Bell Timer, Power Saver, Gas Saver Device, "
        "Fuel Saver, Domestic Water Devices and many more."
    ),
    "socials": {
        "facebook": "https://www.facebook.com/Baron-Techno-Products-107362450652139/",
        "twitter": "https://twitter.com/BaronRoWater",
        "instagram": "https://www.instagram.com/barontechnoproducts/",
        "youtube": "https://www.youtube.com/channel/UCOUXpxdFNHf-Xp1QjwP65mQ/videos",
    },
    "about": {
        "heading": "About BARON TECHNO PRODUCTS",
        "intro": (
            "Established in the year 2002 at Hyderabad, Telangana (India), Baron Techno Products is an "
            "ISO 9001:2015 certified sole proprietorship firm engaged in manufacturing, trading, and wholesale "
            "supplying of Water Treatment Systems, Reverse Osmosis Plants, Water Softeners, Water Level Controllers, "
            "and innovative electrical and energy-saving utility products under the trademark brand BARON™."
        ),
        "infrastructure": (
            "We have established a well-equipped infrastructure facility in Secunderabad, Hyderabad, fitted with "
            "modern fabrication, assembly, and testing machines. Our professionals utilize the installed machinery "
            "to manufacture durable water purification systems tailored to the exact water quality and capacity "
            "requirements of domestic, commercial, and industrial clients."
        ),
        "specialized": (
            "Under the guidance and mentorship of Mr. Amarnath (Proprietor), Baron Techno Products brings over two "
            "decades of domain expertise in water treatment engineering. Our satisfied client base spans across "
            "India as well as international markets including South Africa, Malaysia, and Nepal."
        ),
        "why_us": [
            "ISO 9001:2015 certified manufacturing and quality assurance standards",
            "Over two decades of industry experience since 2002",
            "Dedicated quality controllers inspecting every unit prior to dispatch",
            "Customizable capacities from domestic purifiers to 5000+ LPH RO plants",
            "Reliable on-site installation, commissioning, and after-sales support",
            "Presence in domestic and international markets (South Africa, Malaysia, Nepal)",
        ],
        "vision": (
            "To deliver safe, reliable, and energy-efficient water purification and automation solutions "
            "that enhance everyday health, protect vital infrastructure, and exceed customer expectations "
            "through continuous innovation and ethical business practices."
        ),
        "essence": [
            "Customer-first engineering focused on purity, longevity, and low maintenance",
            "Transparent quotations and honest technical guidance for every water condition",
            "Durable materials including food-grade SS 304/316 and FRP vessels",
            "Prompt service response and readily available genuine RO spare parts",
            "Eco-conscious solutions that minimize water wastage and electricity consumption",
        ],
        "values": [
            {"title": "Innovation", "text": "Continuously improving filtration and automation technologies for modern homes and industries."},
            {"title": "Excellence", "text": "Maintaining rigorous quality standards from raw component sourcing to final testing."},
            {"title": "Respect", "text": "Valuing our customers, technicians, partners, and the environment we serve."},
            {"title": "Integrity", "text": "Conducting business with transparency, fair pricing, and dependable commitments."},
            {"title": "Responsibility", "text": "Championing clean drinking water access and sustainable energy-saving devices."},
        ],
        "team": (
            "Our executive and technical team comprises skilled engineers, fabricators, quality controllers, "
            "and field service technicians dedicated to seamless installation and ongoing support for every client."
        ),
    },
}

CATEGORIES_DATA = [
    {
        "slug": "industrial-ro-plant",
        "name": "Industrial RO Plant",
        "short_title": "Industrial RO Plant",
        "tagline": "Heavy-duty Reverse Osmosis purification plants engineered for factories, hospitals, institutions, and bottling units.",
        "description": (
            "Baron Techno Products manufactures high-capacity Industrial RO Plants designed to purify high-TDS borewell, "
            "river, and municipal water for continuous industrial operations. Built with rugged MS/SS skid frames, "
            "high-pressure multistage pumps, FRP/SS vessels, and automated control panels, our plants deliver consistent "
            "permeate quality with low operating costs."
        ),
        "hero_image": f"{BASE_IMG}/Industrial-Ro.jpg",
        "features": [
            "Heavy-duty FRP / SS 304 & SS 316 skid construction",
            "High-rejection spiral-wound RO membranes for high TDS removal",
            "Fully automatic or semi-automatic control panel with TDS & flow indicators",
            "Low-pressure / high-pressure safety switches and dry-run protection",
            "Multi-grade sand filter, activated carbon filter, and micron cartridge housing",
            "Easy maintenance with chemical dosing and CIP cleaning ports",
        ],
        "specifications": [
            "Capacity Range: 1000 LPH to 10,000+ LPH (customizable)",
            "Input TDS Tolerance: Up to 5000 ppm",
            "Recovery Rate: 50% – 70% depending on feed water quality",
            "Operating Voltage: 415V AC, 3-Phase, 50 Hz",
            "Piping: UPVC / SS 304 high-pressure piping",
        ],
        "applications": [
            "Pharmaceutical & chemical manufacturing",
            "Hospitals, colleges, and large residential townships",
            "Food & beverage processing and packaged drinking water",
            "Boiler feed water and cooling tower makeup",
            "Hotels, resorts, and industrial canteens",
        ],
        "brochure_url": f"{BASE_IMG}/pdf/1000 lph-converted.pdf",
        "brochure_label": "Download 1000 LPH Specification PDF",
        "show_in_nav": True,
        "show_in_footer": False,
        "is_new": False,
        "display_order": 1,
    },
    {
        "slug": "commercial-water-purifier",
        "name": "Commercial Water Purifier",
        "short_title": "Commercial RO Plant",
        "tagline": "Reliable 50 LPH to 5000 LPH Commercial RO Plants for offices, schools, restaurants, and apartments.",
        "description": (
            "Our Commercial RO Plants bridge the gap between domestic purifiers and large industrial systems. "
            "Available in MS powder-coated and full stainless steel (SS) variants across capacities from 50 LPH to 5000 LPH, "
            "each BARON™ commercial plant is pre-tested for output TDS, flow rate, and pressure stability."
        ),
        "hero_image": f"{BASE_IMG}/Commercial-Ro.jpg",
        "features": [
            "Wide capacity selection from 50 LPH to 5000 LPH",
            "Available in powder-coated MS and hygienic SS 304 frames",
            "Integrated sand & carbon filtration with jumbo sediment cartridges",
            "Digital TDS monitor, rotameters, and pressure gauges",
            "Low electricity consumption and compact footprint",
            "Optional ATM/coin dispensing and online water chiller integration",
        ],
        "specifications": [
            "Models: 50 LPH, 100 LPH, 250 LPH, 500 LPH, 1000 LPH, 2000 LPH, 3000 LPH, 5000 LPH",
            "Purification Stages: Pre-filtration + RO + UV / Post Carbon (optional)",
            "Membrane Size: 4040 / 8040 commercial RO elements",
            "Body Material: MS Powder Coated / SS 304",
        ],
        "applications": [
            "Schools, colleges, and coaching centers",
            "Restaurants, cafes, and commercial kitchens",
            "Corporate offices and IT parks",
            "Apartments, hostels, and community water centers",
        ],
        "brochure_url": f"{BASE_IMG}/pdf/50-LPH-Quotation.pdf",
        "brochure_label": "Download 50 LPH Quotation PDF",
        "show_in_nav": True,
        "show_in_footer": True,
        "is_new": False,
        "display_order": 2,
    },
    {
        "slug": "domestic-water-purifiers",
        "name": "Domestic Water Purifiers",
        "short_title": "Domestic Water Purifiers",
        "tagline": "Pure, great-tasting drinking water systems tailored for Indian homes and kitchens.",
        "description": (
            "BARON™ Domestic Water Purifiers combine multi-stage RO, UV, UF, and non-electrical purification "
            "technologies to safeguard your family against dissolved salts, heavy metals, bacteria, and odor. "
            "Choose from sleek wall-mounted Dolphin models, concealed undersink systems, 50 LPH mini-plants, and non-electrical purifiers."
        ),
        "hero_image": f"{BASE_IMG}/AQUA-Glory.jpg",
        "features": [
            "Multi-stage Sediment + Pre-Carbon + RO + UV/TDS Controller purification",
            "Food-grade ABS storage tanks keeping water fresh and hygienic",
            "Sleek wall-mounted, tabletop, and undersink designs",
            "Auto shut-off valve when storage tank is full",
            "Low maintenance with easy-to-replace BARON™ filter cartridges",
        ],
        "specifications": [
            "Storage Capacity: 8 L to 15 L (plus 50 LPH continuous model)",
            "Purification Capacity: 12 – 50 Liters/hour",
            "Power Supply: 230V AC / 24V DC adapter (Non-electrical option available)",
            "Input TDS: Up to 2000 ppm (RO models)",
        ],
        "applications": [
            "Independent houses and apartments",
            "Small offices and clinics",
            "Modular kitchens (undersink variant)",
        ],
        "brochure_url": "",
        "brochure_label": "",
        "show_in_nav": False,
        "show_in_footer": True,
        "is_new": False,
        "display_order": 3,
    },
    {
        "slug": "water-level-controller",
        "name": "Water Level Controller",
        "short_title": "Water Level Controllers",
        "tagline": "Automate overhead and sump tank pumping to prevent overflow and dry running.",
        "description": (
            "Baron Techno Products manufactures a complete lineup of Automatic Water Level Controllers and Alarms "
            "for single-phase, three-phase, and wireless installations. Save thousands of liters of water and protect "
            "your motor pumps from dry-run burnout."
        ),
        "hero_image": f"{BASE_IMG}/wlc-banner.jpg",
        "features": [
            "Automatic motor ON/OFF based on overhead and sump tank water levels",
            "Built-in dry-run protection and high/low voltage cut-off options",
            "Corrosion-resistant stainless steel sensor probes",
            "Visual LED level indicators and manual bypass switch",
            "Wireless RF variant eliminates long terrace-to-sump cabling",
        ],
        "specifications": [
            "Variants: Water Level Alarm, Single Phase, 3-Phase, Wireless",
            "Motor Compatibility: Up to 1.5 HP (1-Phase) & 10 HP (3-Phase)",
            "Operating Voltage: 230V AC / 415V AC, 50 Hz",
        ],
        "applications": [
            "Residential buildings and villas",
            "Apartments and gated communities",
            "Commercial complexes and industrial storage tanks",
        ],
        "brochure_url": f"{BASE_IMG}/pdf/wireless-watercontroller.pdf",
        "brochure_label": "Download Wireless Controller PDF",
        "show_in_nav": True,
        "show_in_footer": True,
        "is_new": False,
        "display_order": 4,
    },
    {
        "slug": "school-bell-timer",
        "name": "School Bell Timer",
        "short_title": "School Bell Timer",
        "tagline": "Programmable automatic digital bell controller for schools, colleges, and factories.",
        "description": (
            "Our Automatic School Bell Timer eliminates manual bell ringing errors by following accurate pre-programmed "
            "schedules every day. Supports multiple bell patterns (short, long, exam, prayer, and lunch break) with "
            "built-in battery backup to preserve time and schedules during power cuts."
        ),
        "hero_image": f"{BASE_IMG}/school-bell.jpg",
        "features": [
            "Microcontroller-based precision real-time clock (RTC)",
            "Up to 30–50 programmable bells per day with weekday/Saturday profiles",
            "Supports multiple bell ring durations and emergency manual trigger",
            "In-built battery backup retains settings during power outages",
            "Simple keypad programming with clear LCD display",
        ],
        "specifications": [
            "Supply Voltage: 230V AC, 50 Hz",
            "Output Relay: Compatible with standard electric gongs and sirens",
            "Mounting: Wall-mountable compact enclosure",
        ],
        "applications": [
            "Schools and junior colleges",
            "Universities and examination halls",
            "Industrial factories and shift-based workplaces",
        ],
        "brochure_url": f"{BASE_IMG}/pdf/School-Bell-Timer.pdf",
        "brochure_label": "Download School Bell Timer PDF",
        "show_in_nav": True,
        "show_in_footer": True,
        "is_new": False,
        "display_order": 5,
    },
    {
        "slug": "water-softeners",
        "name": "Water Softeners",
        "short_title": "Water Softeners",
        "tagline": "Manual and automatic ion-exchange water softeners to combat hard water scale.",
        "description": (
            "Hard water causes white scale deposits on bathroom fittings, clogs geysers and washing machines, "
            "and leads to dry skin and hair fall. BARON™ Water Softeners use food-grade cation exchange resin "
            "to replace calcium and magnesium ions, delivering soft water throughout your home or facility."
        ),
        "hero_image": f"{BASE_IMG}/softner.jpg",
        "features": [
            "Available in Manual Multiport Valve and Fully Automatic regeneration models",
            "Removes calcium and magnesium hardness effectively",
            "Protects plumbing, taps, solar heaters, boilers, and appliances",
            "High-grade FRP pressure vessels resistant to corrosion",
            "Low salt consumption and easy brine regeneration",
        ],
        "specifications": [
            "Resin Type: High-capacity strong acid cation resin (Na+ form)",
            "Flow Capacities: 500 LPH to 10,000+ LPH",
            "Operating Pressure: 1.5 – 4.0 kg/cm²",
        ],
        "applications": [
            "Villas, independent homes, and apartment blocks",
            "Hotels, laundries, and hospitals",
            "Pre-treatment for cooling towers, boilers, and RO plants",
        ],
        "brochure_url": f"{BASE_IMG}/pdf/SOFTNER.pdf",
        "brochure_label": "Download Water Softener PDF",
        "show_in_nav": True,
        "show_in_footer": True,
        "is_new": False,
        "display_order": 6,
    },
    {
        "slug": "catalytic-water-conditioner",
        "name": "Catalytic Water Conditioner",
        "short_title": "Catalytic Water Conditioner",
        "tagline": "Chemical-free, salt-free inline hard water conditioner for scale prevention.",
        "description": (
            "The BARON™ Catalytic Water Conditioner alters the crystal structure of hardness minerals in flowing water "
            "without electricity, salt, or chemicals. It prevents hard scale formation inside pipes and appliances "
            "while preserving beneficial natural minerals in water."
        ),
        "hero_image": f"{BASE_IMG}/Catalytic Water Conditioner.png",
        "features": [
            "Zero electricity, zero salt, and zero recurring consumables",
            "Prevents calcium carbonate scaling in pipelines and fittings",
            "Retains essential minerals for healthy bathing and gardening",
            "Maintenance-free inline alloy core with long service life",
            "Eco-friendly — produces zero reject brine water",
        ],
        "specifications": [
            "Pipe Sizes: 3/4\", 1\", 1.5\", 2\" and industrial flanges",
            "Body: Stainless steel / heavy-duty industrial alloy",
            "Installation: Inline horizontal or vertical mounting",
        ],
        "applications": [
            "Residential overhead tank lines",
            "Agricultural drip irrigation pipelines",
            "Commercial cooling lines and solar water heaters",
        ],
        "brochure_url": f"{BASE_IMG}/Catalytic Water Conditioner.png",
        "brochure_label": "Download Specification Sheet",
        "show_in_nav": True,
        "show_in_footer": True,
        "is_new": False,
        "display_order": 7,
    },
    {
        "slug": "electronic-water-conditioner",
        "name": "Electronic Water Conditioner",
        "short_title": "Electronic Water Conditioner",
        "tagline": "Non-invasive electronic descaling system protecting pipes without cutting plumbing.",
        "description": (
            "Our Electronic Water Conditioner wraps insulated signal coils externally around your existing pipe, "
            "emitting controlled oscillating electromagnetic fields that inhibit hard scale crystal adherence "
            "and gradually loosen existing deposits inside pipelines and heat exchangers."
        ),
        "hero_image": f"{BASE_IMG}/ewc.jpg",
        "features": [
            "Non-invasive wrap-around installation — no pipe cutting required",
            "Compatible with UPVC, CPVC, GI, MS, and copper pipes",
            "No salt, no chemicals, and minimal power consumption",
            "Gradually descales older piping systems",
            "Digital operating status LED indicator",
        ],
        "specifications": [
            "Power Input: 230V AC, 50 Hz (ultra-low wattage)",
            "Supported Pipe Diameters: 1/2\" up to 6\"+ (model dependent)",
            "Enclosure: Weather-resistant industrial housing",
        ],
        "applications": [
            "Homes, apartments, and villas",
            "Hotels and commercial kitchens",
            "Industrial heat exchangers and cooling systems",
        ],
        "brochure_url": f"{BASE_IMG}/pdf/electronic-water-conditioner-converted.pdf",
        "brochure_label": "Download Electronic Conditioner PDF",
        "show_in_nav": True,
        "show_in_footer": True,
        "is_new": False,
        "display_order": 8,
    },
    {
        "slug": "electrostatic-water-conditioner",
        "name": "Electrostatic Water Conditioner",
        "short_title": "Electrostatic Water Conditioner",
        "tagline": "High-voltage electrostatic mineral conditioning for industrial water loops.",
        "description": (
            "Engineered for commercial and industrial hard-water pipelines, the Electrostatic Water Conditioner "
            "uses a controlled electrostatic charge to keep suspended minerals dispersed in water, preventing "
            "scale buildup inside boilers, condensers, and piping networks."
        ),
        "hero_image": f"{BASE_IMG}/ewc.jpg",
        "features": [
            "Continuous scale inhibition without chemical dosing",
            "Extends efficiency and lifespan of boilers and heat exchangers",
            "Corrosion-resistant electrode assembly",
            "Compact inline chamber design",
        ],
        "specifications": [
            "Power: Low-wattage controlled electrostatic unit",
            "Application Pressure: Standard commercial/industrial line pressure",
        ],
        "applications": [
            "Industrial cooling towers",
            "Chillers and HVAC lines",
            "Commercial plumbing loops",
        ],
        "brochure_url": "",
        "brochure_label": "",
        "show_in_nav": False,
        "show_in_footer": False,
        "is_new": False,
        "display_order": 9,
    },
    {
        "slug": "alkaline-water-ionizer",
        "name": "Alkaline Water Purifier - Water Ionizer",
        "short_title": "Alkaline Water Ionizer",
        "tagline": "Advanced ionization systems producing pH-balanced, antioxidant-rich alkaline water.",
        "description": (
            "Experience next-generation healthy hydration with BARON™ Alkaline Water Ionizers (JA series). "
            "Using platinum-coated titanium electrode plates and multi-stage filtration, these systems produce "
            "ionized alkaline water with adjustable pH levels and negative ORP for everyday wellness."
        ),
        "hero_image": f"{BASE_IMG}/Alkaline.jpg",
        "features": [
            "Adjustable pH levels for drinking, cooking, and sanitizing",
            "Multiple titanium-platinum coated electrolysis plates",
            "Sleek touch-panel / LED digital interface",
            "Built-in multi-stage carbon & sediment pre-filtration",
            "Auto-cleaning electrolysis cycle for prolonged plate life",
        ],
        "specifications": [
            "Models Available: JA-103, JA-303, JA-503, JA-703, JA 2000",
            "pH Range: Mild acidic to high alkaline (model dependent)",
            "Installation: Countertop / wall-mounted",
        ],
        "applications": [
            "Health-conscious households",
            "Fitness studios, yoga centers, and wellness clinics",
            "Executive offices and hospitality lounges",
        ],
        "brochure_url": "",
        "brochure_label": "",
        "show_in_nav": True,
        "show_in_footer": False,
        "is_new": False,
        "display_order": 10,
    },
    {
        "slug": "solar-water-heater",
        "name": "Solar Water Heater",
        "short_title": "Solar Water Heater",
        "tagline": "Energy-saving ETC and FPC solar water heating systems for year-round hot water.",
        "description": (
            "Cut down monthly electricity bills with BARON™ Solar Water Heaters. Engineered with high-efficiency "
            "vacuum glass tubes (ETC) and insulated stainless steel storage tanks, our solar heaters deliver reliable "
            "hot water even on cool mornings while reducing your carbon footprint."
        ),
        "hero_image": f"{BASE_IMG}/solar.jpg",
        "features": [
            "High-efficiency evacuated tube collector (ETC) technology",
            "High-density PUF insulation retains water heat overnight",
            "SS 304 / food-grade inner tank with weather-resistant outer cladding",
            "Corrosion-resistant mounting stand built for rooftop durability",
            "Optional electrical backup heater for cloudy monsoon days",
        ],
        "specifications": [
            "Standard Capacities: 100 LPD, 200 LPD, 300 LPD, 500 LPD & custom commercial arrays",
            "Inner Tank Material: SS 304L",
            "Insulation: 50 mm high-density PUF",
        ],
        "applications": [
            "Independent homes and bungalows",
            "Hostels, hospitals, and hotels",
            "Apartments and community showers",
        ],
        "brochure_url": "",
        "brochure_label": "",
        "show_in_nav": True,
        "show_in_footer": True,
        "is_new": False,
        "display_order": 11,
    },
    {
        "slug": "water-tank-filters",
        "name": "Water Tank Filters",
        "short_title": "Water Tank Filters",
        "tagline": "Overhead tank inlet filtration to stop mud, sand, rust, and algae before storage.",
        "description": (
            "BARON™ Overhead Water Tank Filters remove suspended impurities, rust particles, sand, and organic "
            "sludge from incoming water before it reaches your overhead or underground tank. Keeping your storage "
            "tank clean reduces the need for frequent manual tank cleaning and protects downstream taps and purifiers."
        ),
        "hero_image": f"{BASE_IMG}/water-level-filters-(1).jpg",
        "features": [
            "Removes mud, sand, rust flakes, and suspended silt",
            "Prevents overhead tank sludge buildup and choked showers",
            "Easy backwash or cartridge rinse maintenance",
            "Works on gravity or pressurized inlet lines",
        ],
        "specifications": [
            "Connection Sizes: 3/4\", 1\", 1.5\", 2\"",
            "Filtration Micron Rating: Multi-stage sediment capture",
        ],
        "applications": [
            "Residential overhead tanks",
            "Apartment water distribution lines",
            "Pre-filtration for water softeners and RO systems",
        ],
        "brochure_url": f"{BASE_IMG}/water-level-filters-(1).jpg",
        "brochure_label": "Download Tank Filter Brochure",
        "show_in_nav": False,
        "show_in_footer": True,
        "is_new": False,
        "display_order": 12,
    },
    {
        "slug": "street-light-timer",
        "name": "Street Light Timer",
        "short_title": "Street Light Timer",
        "tagline": "Automatic dusk-to-dawn and scheduled lighting control for campuses and streets.",
        "description": (
            "The BARON™ Automatic Street Light Controller (Timer) automates outdoor lighting for apartments, "
            "gated communities, factories, and municipal streets. It eliminates manual switching errors and prevents "
            "daytime electricity wastage."
        ),
        "hero_image": f"{BASE_IMG}/street-light.jpg",
        "features": [
            "Automated ON/OFF scheduling with precision digital timer",
            "Reduces electricity bills by preventing lights from staying ON during daytime",
            "Supports high-load contactor output for LED and sodium/metal halide fixtures",
            "Manual override switch and battery-backed memory",
        ],
        "specifications": [
            "Supply: 230V AC / 415V AC options",
            "Mounting: Weather-sealed wall/panel mount box",
        ],
        "applications": [
            "Gated communities and apartment exteriors",
            "Factory yards and warehouses",
            "Parking lots, schools, and street lighting",
        ],
        "brochure_url": f"{BASE_IMG}/pdf/Street-light-Timer.pdf",
        "brochure_label": "Download Street Light Timer PDF",
        "show_in_nav": False,
        "show_in_footer": True,
        "is_new": False,
        "display_order": 13,
    },
    {
        "slug": "ac-power-saver",
        "name": "AC Power Saver",
        "short_title": "AC Power Saver",
        "tagline": "Smart compressor duty-cycle optimization to lower air conditioner power bills.",
        "description": (
            "Designed for residential and commercial split and window air conditioners, the BARON™ AC Power Saver "
            "intelligently monitors room cooling and compressor run-time to optimize energy consumption while "
            "maintaining comfortable ambient temperatures."
        ),
        "hero_image": f"{BASE_IMG}/ac-power-saver.jpg",
        "features": [
            "Helps optimize compressor run cycles to cut excess electricity consumption",
            "Compatible with split and window AC units",
            "Simple plug-and-wire installation near the AC stabilizer/socket",
            "Protects compressor longevity by reducing thermal stress",
        ],
        "specifications": [
            "Operating Voltage: 230V AC, 50 Hz",
            "AC Capacity Support: Up to 2 Ton (single unit)",
        ],
        "applications": [
            "Homes and bedrooms",
            "Offices, showrooms, and hotel rooms",
            "Clinics and server rooms",
        ],
        "brochure_url": f"{BASE_IMG}/pdf/AC-Power-Device.pdf",
        "brochure_label": "Download AC Power Saver PDF",
        "show_in_nav": False,
        "show_in_footer": True,
        "is_new": False,
        "display_order": 14,
    },
    {
        "slug": "other-products",
        "name": "Other Products",
        "short_title": "Other Products",
        "tagline": "Online water chillers, raw water tanks, SS storage tanks, and SS water coolers.",
        "description": (
            "Explore the latest additions to the BARON™ product line including Online Water Chillers (2 TR & 5 TR), "
            "durable Raw Water Storage Tanks, hygienic Stainless Steel (SS) Storage Tanks, and commercial SS Water Coolers "
            "ready for fast dispatch from Hyderabad."
        ),
        "hero_image": f"{BASE_IMG}/2tr Online Chiller.jpg",
        "features": [
            "Engineered for seamless pairing with BARON™ RO Plants",
            "Food-grade SS 304 construction for hygienic chilled drinking water",
            "Energy-efficient compressors and thermal tank insulation",
            "Custom capacities fabricated on request",
        ],
        "specifications": [
            "Online Chillers: 2 TR and 5 TR capacities",
            "Tanks: Raw Water LLDPE/FRP & SS 304 Storage Tanks",
            "Coolers: Commercial SS Water Coolers",
        ],
        "applications": [
            "Industrial canteens and factory floors",
            "Educational campuses and hospitals",
            "Public drinking water kiosks and events",
        ],
        "brochure_url": "",
        "brochure_label": "",
        "show_in_nav": True,
        "show_in_footer": False,
        "is_new": True,
        "display_order": 15,
    },
]

PRODUCTS_DATA = [
    # Industrial RO Plant
    {
        "category_slug": "industrial-ro-plant",
        "name": "Industrial RO Plant",
        "model_code": "1000+ LPH",
        "description": "High-capacity industrial Reverse Osmosis plant built with FRP/SS vessels, multistage high-pressure pumps, and automatic control panel.",
        "image_url": f"{BASE_IMG}/Industrial-Ro.jpg",
        "specs": ["1000 – 10,000+ LPH", "Up to 5000 ppm TDS", "FRP / SS 304 Skid", "3-Phase Control Panel"],
        "brochure_url": f"{BASE_IMG}/pdf/1000 lph-converted.pdf",
        "is_service_card": True,
        "is_shop_featured": True,
        "display_order": 1,
    },
    {
        "category_slug": "industrial-ro-plant",
        "name": "Ro Membrane Cleaning Chemical",
        "model_code": "CIP Chemical",
        "description": "Specialized antiscalant and membrane cleaning formulation designed to remove inorganic scale and bio-fouling from commercial and industrial RO membranes.",
        "image_url": f"{BASE_IMG}/membrane-cleaning.jpg",
        "specs": ["Restores membrane flux", "Safe for polyamide membranes", "Reduces pressure drop"],
        "brochure_url": f"{BASE_IMG}/pdf/RO-Membrane-Quotation.pdf",
        "is_popular": True,
        "is_service_card": True,
        "display_order": 2,
    },
    # Commercial RO Plant models (9 exact models from site)
    {
        "category_slug": "commercial-water-purifier",
        "name": "Commercial RO Plant",
        "model_code": "50 LPH",
        "description": "Compact 50 LPH commercial purifier ideal for small offices, clinics, cafes, and showrooms.",
        "image_url": f"{BASE_IMG}/50lph.png",
        "specs": ["50 Liters/Hour", "Dual/Triple housing pre-filter", "RO Membranes + High Pressure Pump"],
        "brochure_url": f"{BASE_IMG}/pdf/50-LPH-Quotation.pdf",
        "is_popular": True,
        "is_service_card": True,
        "is_shop_featured": True,
        "display_order": 1,
    },
    {
        "category_slug": "commercial-water-purifier",
        "name": "100 LPH Commercial RO Plant",
        "model_code": "100 LPH",
        "description": "Efficient 100 LPH RO system suited for restaurants, hostels, and mid-size offices.",
        "image_url": f"{BASE_IMG}/Commercial-Ro.jpg",
        "specs": ["100 Liters/Hour", "Sand & Carbon Filtration", "Digital TDS Indicator"],
        "brochure_url": f"{BASE_IMG}/pdf/100 LPH Commercial.pdf",
        "display_order": 2,
    },
    {
        "category_slug": "commercial-water-purifier",
        "name": "250 LPH Commercial RO Plant",
        "model_code": "250 LPH",
        "description": "Heavy-duty 250 LPH plant delivering pure drinking water for schools, apartments, and commercial kitchens.",
        "image_url": f"{BASE_IMG}/Commercial-Ro.jpg",
        "specs": ["250 Liters/Hour", "FRP Vessel Pre-treatment", "4040 RO Membrane"],
        "brochure_url": f"{BASE_IMG}/pdf/250 LPH-converted.pdf",
        "display_order": 3,
    },
    {
        "category_slug": "commercial-water-purifier",
        "name": "500 LPH Commercial RO Plant",
        "model_code": "500 LPH",
        "description": "Robust 500 LPH RO water plant built for continuous daily operation in colleges, factories, and communities.",
        "image_url": f"{BASE_IMG}/Commercial-Ro.jpg",
        "specs": ["500 Liters/Hour", "Multistage SS Pump", "Auto Flushing Panel"],
        "brochure_url": f"{BASE_IMG}/pdf/500 lph-converted.pdf",
        "display_order": 4,
    },
    {
        "category_slug": "commercial-water-purifier",
        "name": "1000 LPH Commercial RO Plant",
        "model_code": "1000 LPH",
        "description": "High-output 1000 LPH RO plant engineered for hospitals, large apartments, and water kiosks.",
        "image_url": f"{BASE_IMG}/Industrial-Ro.jpg",
        "specs": ["1000 Liters/Hour", "Dual 4040/8040 Membranes", "Dosing & CIP Ports"],
        "brochure_url": f"{BASE_IMG}/pdf/1000 lph-converted.pdf",
        "display_order": 5,
    },
    {
        "category_slug": "commercial-water-purifier",
        "name": "2000 LPH Commercial RO Plant",
        "model_code": "2000 LPH",
        "description": "High-recovery 2000 LPH skid-mounted RO plant for institutions, hotels, and large commercial facilities.",
        "image_url": f"{BASE_IMG}/Industrial-Ro.jpg",
        "specs": ["2000 Liters/Hour", "3-Phase Control Panel", "Low Pressure Cutoff"],
        "display_order": 6,
    },
    {
        "category_slug": "commercial-water-purifier",
        "name": "3000 LPH Commercial RO Plant",
        "model_code": "3000 LPH",
        "description": "Enterprise-grade 3000 LPH RO water treatment plant with automated safety interlocks and flow metering.",
        "image_url": f"{BASE_IMG}/Industrial-Ro.jpg",
        "specs": ["3000 Liters/Hour", "High-Rejection Membranes", "UPVC / SS Piping"],
        "display_order": 7,
    },
    {
        "category_slug": "commercial-water-purifier",
        "name": "5000 LPH Commercial RO Plant",
        "model_code": "5000 LPH",
        "description": "Flagship 5000 LPH commercial/industrial RO plant built for bottling, townships, and heavy manufacturing.",
        "image_url": f"{BASE_IMG}/Industrial-Ro.jpg",
        "specs": ["5000 Liters/Hour", "Custom Feed Water Design", "On-site Commissioning"],
        "display_order": 8,
    },
    {
        "category_slug": "commercial-water-purifier",
        "name": "SS Commercial RO Plant",
        "model_code": "SS 304",
        "description": "Corrosion-free full stainless steel commercial RO plant meeting strict food-grade hygiene standards.",
        "image_url": f"{BASE_IMG}/Commercial-Ro.jpg",
        "specs": ["Full SS 304 Frame", "Hygienic & Rust-proof", "250 – 2000 LPH Options"],
        "display_order": 9,
    },
    # Domestic Water Purifiers
    {
        "category_slug": "domestic-water-purifiers",
        "name": "Domestic Water Purifier",
        "model_code": "Aqua Glory",
        "description": "Multi-stage RO+UV+TDS Controller domestic water purifier designed for crystal-clear drinking water at home.",
        "image_url": f"{BASE_IMG}/AQUA-Glory.jpg",
        "specs": ["RO + UV + TDS Control", "Wall-Mountable Cabinet", "Auto Tank Full Cutoff"],
        "is_service_card": True,
        "is_shop_featured": True,
        "display_order": 1,
    },
    {
        "category_slug": "domestic-water-purifiers",
        "name": "Domestic Water Purifier",
        "model_code": "RO Plant",
        "description": "Reliable domestic reverse osmosis purifier removing dissolved solids, heavy metals, and hardness.",
        "image_url": f"{BASE_IMG}/Domestic-roplant.png",
        "specs": ["Multi-stage RO", "Food-grade ABS Tank", "Low Power Usage"],
        "is_popular": True,
        "display_order": 2,
    },
    {
        "category_slug": "domestic-water-purifiers",
        "name": "Water Purifier",
        "model_code": "B-Aqua RO",
        "description": "Sleek B-Aqua RO domestic purifier delivering balanced, great-tasting mineral water.",
        "image_url": f"{BASE_IMG}/b-aquaro.png",
        "specs": ["Compact Modern Body", "Activated Carbon Polish", "12 L/hr Output"],
        "is_popular": True,
        "display_order": 3,
    },
    {
        "category_slug": "domestic-water-purifiers",
        "name": "Water Purifier - Dolphin Model",
        "model_code": "Dolphin",
        "description": "Popular Dolphin-series transparent tank RO purifier with easy visual level checking and durable pump.",
        "image_url": f"{BASE_IMG}/baron-dolphin.png",
        "specs": ["Classic Dolphin Body", "Easy Cartridge Service", "High TDS Rejection"],
        "is_popular": True,
        "display_order": 4,
    },
    {
        "category_slug": "domestic-water-purifiers",
        "name": "Non Electrical - Ultimate Water Purifier",
        "model_code": "Ultimate",
        "description": "Electricity-free gravity/inline purification system ideal for low-TDS municipal water and areas with power cuts.",
        "image_url": f"{BASE_IMG}/ultimate-non.png",
        "specs": ["Zero Electricity Needed", "UF + Carbon Filtration", "Low Maintenance"],
        "is_popular": True,
        "display_order": 5,
    },
    {
        "category_slug": "domestic-water-purifiers",
        "name": "Domestic RO - Undersink",
        "model_code": "Undersink",
        "description": "Concealed under-the-counter RO system with dedicated SS faucet for clutter-free modular kitchens.",
        "image_url": f"{BASE_IMG}/Domestic-roplant.png",
        "specs": ["Hidden Under-Counter Fit", "Pressurized Storage Tank", "Dedicated Goose-Neck Tap"],
        "display_order": 6,
    },
    {
        "category_slug": "domestic-water-purifiers",
        "name": "Domestic UV Water Purifier",
        "model_code": "UV Series",
        "description": "Ultraviolet sterilization purifier eliminating bacteria and viruses while retaining natural water minerals.",
        "image_url": f"{BASE_IMG}/b-aquaro.png",
        "specs": ["UV Lamp Chamber", "Ideal for Soft/Municipal Water", "Zero Water Wastage"],
        "display_order": 7,
    },
    {
        "category_slug": "domestic-water-purifiers",
        "name": "Domestic RO 50 LPH",
        "model_code": "50 LPH",
        "description": "High-flow 50 LPH domestic/villa RO unit suitable for large joint families and home kitchens.",
        "image_url": f"{BASE_IMG}/50lph.png",
        "specs": ["50 L/hr Flow Rate", "Heavy-Duty Booster Pump", "Dual Membrane Option"],
        "display_order": 8,
    },
    # Water Level Controller
    {
        "category_slug": "water-level-controller",
        "name": "Water Level Alarm",
        "model_code": "WLA-01",
        "description": "Audible overflow alert alarm notifying you the moment your overhead water tank is full.",
        "image_url": f"{BASE_IMG}/wlc-banner.jpg",
        "specs": ["Loud Voice/Buzzer Alert", "Compact Wall Mount", "Stainless Steel Probes"],
        "display_order": 1,
    },
    {
        "category_slug": "water-level-controller",
        "name": "Single Phase Automatic Water Level Controller",
        "model_code": "WLC-1P",
        "description": "Automatic ON/OFF pump controller for single-phase borewell, sump, and overhead motors.",
        "image_url": f"{BASE_IMG}/wlc-banner.jpg",
        "specs": ["Single Phase up to 1.5 HP", "Dry-Run Protection", "LED Level Display"],
        "display_order": 2,
    },
    {
        "category_slug": "water-level-controller",
        "name": "3 Phase Automatic Water Level Controller",
        "model_code": "WLC-3P",
        "description": "Heavy-duty three-phase water level automation unit designed for apartments and commercial pump rooms.",
        "image_url": f"{BASE_IMG}/wlc-banner.jpg",
        "specs": ["3-Phase Starter Compatible", "Phase Failure Protection", "Manual/Auto Switch"],
        "display_order": 3,
    },
    {
        "category_slug": "water-level-controller",
        "name": "Wireless Water Level Controller",
        "model_code": "WLC-RF",
        "description": "Cable-free wireless controller using RF transmission between rooftop tank transmitter and motor receiver.",
        "image_url": f"{BASE_IMG}/wlc-banner.jpg",
        "specs": ["No Terrace Wiring", "Long-Range RF Signal", "Weatherproof Sensor Box"],
        "brochure_url": f"{BASE_IMG}/pdf/wireless-watercontroller.pdf",
        "display_order": 4,
    },
    # Water Softeners
    {
        "category_slug": "water-softeners",
        "name": "Manual Water Softener",
        "model_code": "WS-MAN",
        "description": "Economical ion-exchange softener operated with an easy-to-turn multiport regeneration valve.",
        "image_url": f"{BASE_IMG}/softner.jpg",
        "specs": ["FRP Vessel", "Multiport Valve", "Easy Salt Regeneration"],
        "brochure_url": f"{BASE_IMG}/pdf/SOFTNER.pdf",
        "display_order": 1,
    },
    {
        "category_slug": "water-softeners",
        "name": "Automatic Water Softener",
        "model_code": "WS-AUTO",
        "description": "Fully automated softener featuring programmable valve regeneration based on volume or time.",
        "image_url": f"{BASE_IMG}/softner.jpg",
        "specs": ["Auto Multiport Valve", "Hands-free Regeneration", "High Flow Rates"],
        "brochure_url": f"{BASE_IMG}/pdf/SOFTNER.pdf",
        "display_order": 2,
    },
    # Alkaline Water Ionizer (5 JA models)
    {
        "category_slug": "alkaline-water-ionizer",
        "name": "Alkaline Water Ionizer JA-103",
        "model_code": "JA-103",
        "description": "Compact entry-level alkaline water ionizer offering pH-balanced hydration for daily family drinking.",
        "image_url": f"{BASE_IMG}/Water-Ionizer-JA-103.jpg",
        "specs": ["Multiple pH Settings", "Titanium-Platinum Plates", "Sleek Countertop Design"],
        "is_shop_featured": True,
        "display_order": 1,
    },
    {
        "category_slug": "alkaline-water-ionizer",
        "name": "Alkaline Water Ionizer JA-303",
        "model_code": "JA-303",
        "description": "Mid-range ionizer delivering antioxidant-rich water with enhanced ORP performance.",
        "image_url": f"{BASE_IMG}/Water-Ionizer-JA-303.jpg",
        "specs": ["Digital Display", "Auto Plate Cleaning", "Integrated Pre-Filter"],
        "display_order": 2,
    },
    {
        "category_slug": "alkaline-water-ionizer",
        "name": "Alkaline Water Ionizer JA-503",
        "model_code": "JA-503",
        "description": "5-plate alkaline water ionizer tailored for larger families and wellness offices.",
        "image_url": f"{BASE_IMG}/Water-Ionizer-JA-503.jpg",
        "specs": ["5 Electrolysis Plates", "Wide pH Spectrum", "Touch Control Interface"],
        "display_order": 3,
    },
    {
        "category_slug": "alkaline-water-ionizer",
        "name": "Alkaline Water Ionizer JA-703",
        "model_code": "JA-703",
        "description": "7-plate high-performance alkaline water ionizer producing strong negative ORP ionized water.",
        "image_url": f"{BASE_IMG}/Water-Ionizer-JA-703.jpg",
        "specs": ["7 Titanium-Platinum Plates", "High Antioxidant Output", "Voice & LCD Alerts"],
        "display_order": 4,
    },
    {
        "category_slug": "alkaline-water-ionizer",
        "name": "Alkaline Water Ionizer JA 2000",
        "model_code": "JA-2000",
        "description": "Commercial-grade premium water ionizer engineered for high-volume wellness centers and offices.",
        "image_url": f"{BASE_IMG}/Water-Ionizer-JA-2000.jpg",
        "specs": ["High Flow Capacity", "Multi-stage Filtration", "Heavy-duty Cell Design"],
        "display_order": 5,
    },
    # Other / New Products (5 items from Baron-New-Products.html)
    {
        "category_slug": "other-products",
        "name": "2 TR Online Chiller",
        "model_code": "2 TR",
        "description": "Inline 2-Ton refrigeration water chiller delivering continuously chilled RO drinking water for schools and offices.",
        "image_url": f"{BASE_IMG}/2tr Online Chiller.jpg",
        "specs": ["2 TR Cooling Capacity", "SS Cooling Coil", "Fast Continuous Chilling"],
        "display_order": 1,
    },
    {
        "category_slug": "other-products",
        "name": "5 TR Online Chiller",
        "model_code": "5 TR",
        "description": "Heavy-duty 5 TR online chiller built for industrial canteens, commercial kitchens, and large water plants.",
        "image_url": f"{BASE_IMG}/5 tr Online Chiller.jpg",
        "specs": ["5 TR Heavy Duty", "Insulated SS Tank", "Energy-Efficient Compressor"],
        "display_order": 2,
    },
    {
        "category_slug": "other-products",
        "name": "Raw Water Tanks",
        "model_code": "RWT",
        "description": "Durable food-grade raw water storage tanks designed as feed reservoirs for commercial and industrial RO plants.",
        "image_url": f"{BASE_IMG}/raw water tanks.jpg",
        "specs": ["UV-Stabilized Material", "Multiple Capacities", "Inlet/Outlet Fittings"],
        "display_order": 3,
    },
    {
        "category_slug": "other-products",
        "name": "SS Storage Tanks",
        "model_code": "SS-304",
        "description": "Hygienic stainless steel RO permeate storage tanks preventing algae growth and preserving pure water taste.",
        "image_url": f"{BASE_IMG}/SS Storage Tanks.jpg",
        "specs": ["Food-Grade SS 304", "Rust & Algae Free", "Custom Capacities"],
        "display_order": 4,
    },
    {
        "category_slug": "other-products",
        "name": "SS Water Cooler",
        "model_code": "SS-WC",
        "description": "Commercial stainless steel drinking water cooler ideal for public spaces, campuses, temples, and factories.",
        "image_url": f"{BASE_IMG}/SS Water Cooler.jpg",
        "specs": ["Full SS Body & Tank", "Multi-Tap Output", "High Cooling Efficiency"],
        "display_order": 5,
    },
]

SPARE_PARTS_DATA = [
    ("BNQS GPD Pump", "Pumps"),
    ("Domestic RO Membrane", "Membranes"),
    ("Dosing Pump", "Pumps"),
    ("Floty (Float Switch)", "Accessories"),
    ("Flow Meters", "Instruments"),
    ("Jumbo Filter Bag", "Filters"),
    ("Jumbo Filter Set", "Filters"),
    ("Pressure Gauge", "Instruments"),
    ("RO Coin Machine", "Automation"),
    ("RO Commercial Membrane Housings", "Housings"),
    ("RO Commercial Membrane", "Membranes"),
    ("RO Control Panel", "Automation"),
    ("RO High Pressure Pump", "Pumps"),
    ("RO Raw Water Pump", "Pumps"),
    ("RO SS Control Panel", "Automation"),
    ("RO UV Set", "Purification"),
    ("TDS Meter", "Instruments"),
    ("Multiport Valve", "Valves"),
    ("Online Chiller", "Cooling"),
    ("Automatic Multi Port Valve", "Valves"),
    ("RO Membrane Cleaning Chemical", "Chemicals"),
    ("SS RO Water Plant", "Systems"),
    ("Flow Meter (Panel Mount)", "Instruments"),
    ("CRI Pumps", "Pumps"),
    ("Jumbo Filter Housing", "Filters"),
    ("SS Water Dispenser (Dual Tap)", "Cooling"),
    ("SS Water Dispenser (Single Tap)", "Cooling"),
    ("SS Water Tanks", "Tanks"),
    ("Water Level Controller", "Automation"),
]

SPARE_IMAGE_MAP = {
    "RO Membrane Cleaning Chemical": f"{BASE_IMG}/membrane-cleaning.jpg",
    "Online Chiller": f"{BASE_IMG}/2tr Online Chiller.jpg",
    "SS RO Water Plant": f"{BASE_IMG}/Commercial-Ro.jpg",
    "SS Water Tanks": f"{BASE_IMG}/SS Storage Tanks.jpg",
    "Water Level Controller": f"{BASE_IMG}/wlc-banner.jpg",
}

GALLERY_PRODUCTS = [
    ("Domestic Water Purifier - Dolphin Model", f"{BASE_IMG}/baron-dolphin.png"),
    ("Domestic RO Plant", f"{BASE_IMG}/Domestic-roplant.png"),
    ("Aqua Glory Water Purifier", f"{BASE_IMG}/AQUA-Glory.png" if False else f"{BASE_IMG}/AQUA-Glory.jpg"),
    ("B-Aqua RO Purifier", f"{BASE_IMG}/b-aquaro.png"),
    ("50 LPH Commercial RO", f"{BASE_IMG}/50lph.png"),
    ("Ultimate Non-Electrical Purifier", f"{BASE_IMG}/ultimate-non.png"),
    ("Commercial RO Plant", f"{BASE_IMG}/Commercial-Ro.jpg"),
    ("Industrial RO Plant", f"{BASE_IMG}/Industrial-Ro.jpg"),
    ("Alkaline Water Ionizer", f"{BASE_IMG}/Alkaline.jpg"),
    ("Alkaline Ionizer JA-103", f"{BASE_IMG}/Water-Ionizer-JA-103.jpg"),
    ("Alkaline Ionizer JA-303", f"{BASE_IMG}/Water-Ionizer-JA-303.jpg"),
    ("Alkaline Ionizer JA-503", f"{BASE_IMG}/Water-Ionizer-JA-503.jpg"),
    ("Alkaline Ionizer JA-703", f"{BASE_IMG}/Water-Ionizer-JA-703.jpg"),
    ("Alkaline Ionizer JA-2000", f"{BASE_IMG}/Water-Ionizer-JA-2000.jpg"),
    ("2 TR Online Chiller", f"{BASE_IMG}/2tr Online Chiller.jpg"),
    ("5 TR Online Chiller", f"{BASE_IMG}/5 tr Online Chiller.jpg"),
    ("Raw Water Tanks", f"{BASE_IMG}/raw water tanks.jpg"),
    ("SS Storage Tanks", f"{BASE_IMG}/SS Storage Tanks.jpg"),
    ("SS Water Cooler", f"{BASE_IMG}/SS Water Cooler.jpg"),
    ("RO Membrane Cleaning Chemical", f"{BASE_IMG}/membrane-cleaning.jpg"),
    ("Catalytic Water Conditioner", f"{BASE_IMG}/Catalytic Water Conditioner.png"),
    ("Overhead Water Tank Filter", f"{BASE_IMG}/water-level-filters-(1).jpg"),
]

INSTALL_NUMS = [1, 3, 4, 5, 6, 8, 9, 10, 11, 13, 14, 15, 18, 19, 20]

DOWNLOADS_DATA = [
    ("50 LPH Commercial RO Quotation", "Commercial RO", f"{BASE_IMG}/pdf/50-LPH-Quotation.pdf", "PDF", "Technical specs and quotation brochure for 50 LPH RO Plant."),
    ("100 LPH Commercial RO Plant", "Commercial RO", f"{BASE_IMG}/pdf/100 LPH Commercial.pdf", "PDF", "Specifications for 100 LPH commercial RO system."),
    ("250 LPH Commercial RO Plant", "Commercial RO", f"{BASE_IMG}/pdf/250 LPH-converted.pdf", "PDF", "Complete details for 250 LPH RO plant."),
    ("500 LPH Commercial RO Plant", "Commercial RO", f"{BASE_IMG}/pdf/500 lph-converted.pdf", "PDF", "Technical brochure for 500 LPH RO system."),
    ("1000 LPH Industrial RO Plant", "Industrial RO", f"{BASE_IMG}/pdf/1000 lph-converted.pdf", "PDF", "Full specification sheet for 1000 LPH RO plant."),
    ("RO Membrane Quotation", "Spares & Chemicals", f"{BASE_IMG}/pdf/RO-Membrane-Quotation.pdf", "PDF", "Pricing & technical specifications for RO membranes."),
    ("Wireless Water Level Controller", "Automation", f"{BASE_IMG}/pdf/wireless-watercontroller.pdf", "PDF", "Installation & feature guide for wireless WLC."),
    ("Overhead Water Tank Filters", "Water Treatment", f"{BASE_IMG}/water-level-filters-(1).jpg", "IMG", "Product overview sheet for water tank filters."),
    ("Automatic School Bell Timer", "Automation", f"{BASE_IMG}/pdf/School-Bell-Timer.pdf", "PDF", "User guide and scheduling details for school bell timer."),
    ("Automatic Street Light Timer", "Automation", f"{BASE_IMG}/pdf/Street-light-Timer.pdf", "PDF", "Technical brochure for automatic street light controller."),
    ("Water Softener Systems", "Water Treatment", f"{BASE_IMG}/pdf/SOFTNER.pdf", "PDF", "Manual & automatic water softener specifications."),
    ("Catalytic Water Conditioner", "Water Treatment", f"{BASE_IMG}/Catalytic Water Conditioner.png", "IMG", "Brochure for salt-free catalytic water conditioner."),
    ("Electronic Water Conditioner", "Water Treatment", f"{BASE_IMG}/pdf/electronic-water-conditioner-converted.pdf", "PDF", "Technical guide for wrap-around electronic conditioner."),
    ("AC Power Saver Device", "Energy Savers", f"{BASE_IMG}/pdf/AC-Power-Device.pdf", "PDF", "Energy saving overview and wiring guide."),
]

CERTIFICATES_DATA = [
    ("ISO 9001:2015 Certificate", "Quality Management System", f"{BASE_IMG}/iso-baron.jpg"),
    ("CE Certification", "European Conformity Standard", f"{BASE_IMG}/Baron-CE.jpg"),
    ("IEC Certificate", "Import Export Code", f"{BASE_IMG}/Baron-IEC.jpg"),
    ("Commercial Tax Registration", "Government of Telangana", f"{BASE_IMG}/certi1.jpg"),
    ("MSME Recognition Award", "Ministry of MSME", f"{BASE_IMG}/Baron-certificate.jpg"),
    ("MSME Registration Certificate", "Udyam / MSME India", f"{BASE_IMG}/MSME.jpg"),
]


def seed_database(db: Session) -> None:
    if db.query(ProductCategory).first():
        return

    slug_to_cat = {}
    for cat_data in CATEGORIES_DATA:
        cat = ProductCategory(
            slug=cat_data["slug"],
            name=cat_data["name"],
            short_title=cat_data["short_title"],
            tagline=cat_data["tagline"],
            description=cat_data["description"],
            hero_image=cat_data["hero_image"],
            features_json=json.dumps(cat_data["features"]),
            specifications_json=json.dumps(cat_data["specifications"]),
            applications_json=json.dumps(cat_data["applications"]),
            brochure_url=cat_data["brochure_url"],
            brochure_label=cat_data["brochure_label"],
            show_in_nav=cat_data["show_in_nav"],
            show_in_footer=cat_data["show_in_footer"],
            is_new=cat_data["is_new"],
            display_order=cat_data["display_order"],
        )
        db.add(cat)
        db.flush()
        slug_to_cat[cat.slug] = cat

    for p in PRODUCTS_DATA:
        cat = slug_to_cat[p["category_slug"]]
        db.add(
            Product(
                category_id=cat.id,
                name=p["name"],
                model_code=p.get("model_code", ""),
                description=p.get("description", ""),
                image_url=p.get("image_url", ""),
                specs_json=json.dumps(p.get("specs", [])),
                brochure_url=p.get("brochure_url", ""),
                is_popular=p.get("is_popular", False),
                is_service_card=p.get("is_service_card", False),
                is_shop_featured=p.get("is_shop_featured", False),
                display_order=p.get("display_order", 0),
            )
        )

    for idx, (name, group) in enumerate(SPARE_PARTS_DATA, start=1):
        db.add(
            SparePart(
                name=name,
                group_name=group,
                image_url=SPARE_IMAGE_MAP.get(name, f"{BASE_IMG}/Commercial-Ro.jpg"),
                description=f"Genuine BARON™ {name.lower()} available for domestic, commercial, and industrial RO plants.",
                display_order=idx,
            )
        )

    order = 1
    for title, url in GALLERY_PRODUCTS:
        db.add(GalleryItem(title=title, item_type="product", image_url=url, display_order=order))
        order += 1
    for num in INSTALL_NUMS:
        db.add(
            GalleryItem(
                title=f"Baron RO Plant Installation #{num}",
                item_type="installation",
                image_url=f"{BASE_IMG}/Installations/{num}.jpg",
                display_order=order,
            )
        )
        order += 1

    for idx, (title, cat, url, ftype, desc) in enumerate(DOWNLOADS_DATA, start=1):
        db.add(
            DownloadItem(
                title=title,
                category=cat,
                file_url=url,
                file_type=ftype,
                description=desc,
                display_order=idx,
            )
        )

    for idx, (title, issuer, url) in enumerate(CERTIFICATES_DATA, start=1):
        db.add(Certificate(title=title, issuer=issuer, image_url=url, display_order=idx))

    db.commit()
