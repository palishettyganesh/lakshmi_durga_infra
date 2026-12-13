from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.api.auth import current_user, db
from app.infrastructure.database import SystemSetting, User
from app.main import app


def test_services_publication_filters_drafts_and_rejects_stale_changes():
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    SystemSetting.__table__.create(engine)

    def database():
        with Session(engine) as session:
            yield session

    route = "/api/v1/service-catalogue"
    item = {
        "slug": "glass-elevation",
        "name": "Glass Elevation Systems",
        "category": "Glass & Aluminium Works",
        "description": "Aluminium and DGU glazing.",
        "details": "Exterior glazing systems.",
        "offerings": ["Aluminium glass elevations", "DGU glass elevations"],
        "published": True,
        "cover": {"path": "/images/services/glass-elevation.jpg", "alt": "Glass elevation"},
    }
    payload = {
        "revision": 0,
        "featured": "glass-elevation",
        "services": [item, {**item, "slug": "draft", "published": False}],
    }
    app.dependency_overrides[db] = database
    try:
        with TestClient(app) as client:
            assert client.get(route).json()["services"] is None
            assert client.put(route + "/editor", json=payload).status_code in (401, 403)
            app.dependency_overrides[current_user] = lambda: User(role="customer")
            assert client.get(route + "/editor").status_code == 403
            app.dependency_overrides[current_user] = lambda: User(role="editor")
            assert client.put(route + "/editor", json={**payload, "featured": "draft"}).status_code == 422
            saved = client.put(route + "/editor", json=payload)
            assert saved.status_code == 200
            assert saved.json()["revision"] == 1
            public = client.get(route)
            assert public.headers["Cache-Control"] == "no-store"
            assert [service["slug"] for service in public.json()["services"]] == ["glass-elevation"]
            assert len(client.get(route + "/editor").json()["services"]) == 2
            assert client.put(route + "/editor", json=payload).status_code == 409
            assert client.post(route + "/editor/image", json={"data": "aW52YWxpZA==", "alt": "Invalid"}).status_code == 422
    finally:
        app.dependency_overrides.clear()
        engine.dispose()
