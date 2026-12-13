from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.api.auth import current_user, db
from app.infrastructure.database import SystemSetting, User
from app.main import app


def test_company_sections_publish_persists_and_filters_unpublished_faqs():
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    SystemSetting.__table__.create(engine)

    def database():
        with Session(engine) as session:
            yield session

    route = "/api/v1/company-sections"
    draft = {"revision": 0, "content": {
        "about": {"published": True, "heading": "About", "introduction": "Introduction", "journeyHeading": "Journey", "journey": "Details", "image": "/images/company/journey.jpg", "milestones": []},
        "proprietor": {"published": True, "name": "Proprietor", "designation": "Proprietor", "biography": "Biography", "portrait": None, "education": "", "experience": []},
        "faqs": [
            {"question": "Published question", "answer": "Answer", "published": True},
            {"question": "Draft question", "answer": "Hidden", "published": False},
        ],
        "contact": {"address": "Vijayawada", "primaryPhone": "9948597692", "secondaryPhone": "", "email": "example@example.org", "whatsapp": "9948597692", "hours": "", "directions": "", "image": "/images/company/office.jpg", "template": "Name: {name}"},
    }}
    app.dependency_overrides[db] = database
    try:
        with TestClient(app) as client:
            assert client.get(route).json() == {"content": None, "revision": 0}
            assert client.put(route + "/editor", json=draft).status_code in (401, 403)
            app.dependency_overrides[current_user] = lambda: User(role="customer")
            assert client.get(route + "/editor").status_code == 403
            app.dependency_overrides[current_user] = lambda: User(role="editor")
            invalid = {**draft, "content": {**draft["content"], "contact": {**draft["content"]["contact"], "whatsapp": "bad"}}}
            assert client.put(route + "/editor", json=invalid).status_code == 422
            saved = client.put(route + "/editor", json=draft)
            assert saved.status_code == 200
            assert saved.json()["revision"] == 1
            assert client.get(route + "/editor").json() == saved.json()
            public = client.get(route)
            assert public.headers["Cache-Control"] == "no-store"
            assert [entry["question"] for entry in public.json()["content"]["faqs"]] == ["Published question"]
            assert client.put(route + "/editor", json=draft).status_code == 409
    finally:
        app.dependency_overrides.clear()
        engine.dispose()
