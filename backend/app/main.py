import os
from contextlib import asynccontextmanager
from pathlib import Path
from sqlalchemy import text
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

load_dotenv(Path(__file__).resolve().parent.parent / ".env")

from .database import Base, SessionLocal, engine
from .routers import admin, assistant, catalog, inquiries, orders
from .seed import seed_database


def _migrate_sqlite_columns():
    """Safely add newly introduced columns to existing SQLite tables."""
    with engine.connect() as conn:
        for ddl in [
            "ALTER TABLE inquiries ADD COLUMN status VARCHAR(40) DEFAULT 'New'",
            "ALTER TABLE inquiries ADD COLUMN admin_note TEXT DEFAULT ''",
        ]:
            try:
                conn.execute(text(ddl))
                conn.commit()
            except Exception:
                pass


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    _migrate_sqlite_columns()
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="Baron Techno Products API",
    description="Backend API for Baron Techno Products (React + Python FastAPI clone)",
    version="1.0.0",
    lifespan=lifespan,
)

allowed_origins = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,http://127.0.0.1:3000",
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in allowed_origins if o.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "baron-techno-products-api"}


app.include_router(catalog.router)
app.include_router(inquiries.router)
app.include_router(orders.router)
app.include_router(assistant.router)
app.include_router(admin.router)

# Serve admin-uploaded images
UPLOADS_DIR = Path(__file__).resolve().parent.parent / "uploads"
UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOADS_DIR), name="uploads")

# Serve built React frontend if present (production convenience)
FRONTEND_DIST = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"
if FRONTEND_DIST.exists():
    app.mount("/assets", StaticFiles(directory=FRONTEND_DIST / "assets"), name="assets")

    @app.get("/{full_path:path}")
    def serve_spa(full_path: str):
        candidate = FRONTEND_DIST / full_path
        if full_path and candidate.is_file():
            return FileResponse(candidate)
        return FileResponse(FRONTEND_DIST / "index.html")
