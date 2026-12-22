# Baron Techno Products (btp) — Python + React Clone

A full-stack clone of **Baron Techno Products** (`barontechnoproducts.in`) built with:
- **Backend**: Python (FastAPI + SQLAlchemy + SQLite + Pydantic)
- **Frontend**: React JS (Vite + React Router + Lucide Icons)

## Project Structure

```text
btp/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app, CORS, SPA dist fallback
│   │   ├── database.py          # SQLite SQLAlchemy engine
│   │   ├── models.py            # ORM tables (categories, products, spares, gallery, downloads, certificates, inquiries)
│   │   ├── schemas.py           # Pydantic v2 schemas
│   │   ├── seed.py              # Baron Techno Products catalog & company info
│   │   └── routers/
│   │       ├── catalog.py       # Public catalog/content APIs
│   │       └── inquiries.py     # Math captcha + inquiry submission API
│   ├── download_assets.py       # Optional helper to mirror remote images/PDFs locally
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/client.js        # API client
│   │   ├── components/          # Header, Footer, ProductCarousel, ProductSidebar, QuickContactForm, SmartImage
│   │   └── pages/               # Home, About, ProductCategory (15 categories), Gallery, SpareParts, Downloads, Shop, Contact
│   ├── index.html
│   ├── package.json
│   └── vite.config.js           # Proxies /api -> http://127.0.0.1:8000
└── start.ps1                    # Launch backend & frontend together on Windows
```

## Quick Start

### 1. Run Backend (FastAPI)
```powershell
cd backend
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```
The SQLite database (`backend/btp.db`) is automatically created and seeded on first startup.
API docs are available at `http://localhost:8000/docs`.

### 2. Run Frontend (React JS)
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

### Optional: Production Build Served by FastAPI
```powershell
cd frontend
npm run build
```
Once `frontend/dist` exists, FastAPI automatically serves the built React app at `http://localhost:8000/`.

## Baron AI Customer Support Assistant

The website includes a floating **Ask Baron AI** chat widget powered by FastAPI (`/api/chat` and `/api/chat/suggestions`):
- **Live Gemini AI mode (`gemini-4-hydrogen`)**: Copy `backend/.env.example` to `backend/.env`, set your `GEMINI_API_KEY`, and install `google-genai` (`python -m pip install -r backend/requirements.txt`). The assistant automatically grounds answers in your live SQLite catalog (categories, models, spares, downloads, certificates, and contact info).
- **Zero-config fallback mode**: If no API key is configured yet, the assistant still responds immediately using the built-in Baron Techno Products catalog knowledge base so the chat widget works right out of the box.
- Includes **5 pre-displayed starter questions** customers can tap immediately.
