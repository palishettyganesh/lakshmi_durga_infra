import logging
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import get_settings
from app.infrastructure.database import session_factory
from app.api.auth import router as auth_router
from app.api.products import router as products_router
from app.api.services import router as services_router
from app.api.company_sections import router as company_sections_router
from app.api.site_settings import router as site_settings_router

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
settings = get_settings()
app = FastAPI(title=settings.app_name, version="0.1.0", docs_url="/api/docs", openapi_url="/api/openapi.json")
app.include_router(auth_router)
app.include_router(products_router)
app.include_router(services_router)
app.include_router(company_sections_router)
app.include_router(site_settings_router)
if settings.frontend_origins:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[origin.strip() for origin in settings.frontend_origins.split(",") if origin.strip()],
        allow_methods=["GET", "POST", "PUT"],
        allow_headers=["Authorization", "Content-Type"],
    )

@app.get("/api/v1/health", tags=["health"])
def health(): return {"status": "ok", "service": "api", "environment": settings.environment}

@app.get("/api/v1/health/database", tags=["health"])
def database_health():
    factory = session_factory()
    if factory is None: raise HTTPException(503, "Database is not configured")
    try:
        with factory() as session: session.execute(__import__("sqlalchemy").text("SELECT 1"))
    except Exception as exc:
        logging.getLogger(__name__).warning("database health check failed: %s", exc)
        raise HTTPException(503, "Database is unavailable") from exc
    return {"status": "ok", "database": "available"}
