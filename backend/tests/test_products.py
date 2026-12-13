from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.api.auth import current_user, db
from app.infrastructure.database import SystemSetting, User
from app.main import app


def test_catalogue_publication_requires_editor_and_persists():
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    SystemSetting.__table__.create(engine)

    def test_db():
        with Session(engine) as session:
            yield session

    path = "/api/v1/products"
    payload = {
        "revision": 0,
        "products": [
            {"slug": "grass", "name": "Garden Grass", "description": "Garden finish", "visible": False}
        ],
    }
    app.dependency_overrides[db] = test_db
    try:
        with TestClient(app) as client:
            initial = client.get(path)
            assert initial.json() == {"revision": 0, "products": []}
            assert initial.headers["Cache-Control"] == "no-store"
            assert client.put(path, json=payload).status_code in (401, 403)
            app.dependency_overrides[current_user] = lambda: User(role="customer")
            assert client.put(path, json=payload).status_code == 403
            app.dependency_overrides[current_user] = lambda: User(role="editor")
            published = client.put(path, json=payload)
            assert published.status_code == 200
            assert published.json() == {"revision": 1, "products": payload["products"]}
            assert client.get(path).json() == published.json()
            assert client.put(path, json=payload).status_code == 409
    finally:
        app.dependency_overrides.clear()
        engine.dispose()
