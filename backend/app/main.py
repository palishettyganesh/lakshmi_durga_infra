import logging
from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.core.config import get_settings
from app.infrastructure.database import session_factory
from app.api.auth import router as auth_router
from app.api.products import router as products_router
from app.api.services import router as services_router
from app.api.company_sections import router as company_sections_router
from app.api.site_settings import router as site_settings_router
from app.api.media import router as media_router

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
settings = get_settings()
app = FastAPI(title=settings.app_name, version="0.1.0", docs_url="/api/docs", openapi_url="/api/openapi.json")
app.include_router(auth_router)
app.include_router(products_router)
app.include_router(services_router)
app.include_router(company_sections_router)
app.include_router(site_settings_router)
app.include_router(media_router)
if settings.frontend_origins:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[origin.strip() for origin in settings.frontend_origins.split(",") if origin.strip()],
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
        allow_headers=["Authorization", "Content-Type"],
        allow_credentials=False,
    )

SECURITY_HEADERS = {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
}


@app.middleware("http")
async def security_headers(request: Request, call_next):
    response = await call_next(request)
    for name, value in SECURITY_HEADERS.items():
        response.headers[name] = value
    return response


@app.exception_handler(RequestValidationError)
async def request_validation_error(request: Request, exc: RequestValidationError):
    errors = [
        {"loc": error.get("loc"), "msg": error.get("msg"), "type": error.get("type")}
        for error in exc.errors()
    ]
    return JSONResponse(status_code=422, content={"detail": errors}, headers=SECURITY_HEADERS)


@app.exception_handler(Exception)
async def unhandled_error(request: Request, exc: Exception):
    logging.getLogger(__name__).exception(
        "Unhandled API exception for %s %s", request.method, request.url.path
    )
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error"},
        headers=SECURITY_HEADERS,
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
