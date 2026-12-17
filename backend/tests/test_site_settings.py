from fastapi.testclient import TestClient
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.api.auth import current_user, db
from app.api.site_settings import DEFAULT_FOOTER, FOOTER_KEY
from app.infrastructure.database import SystemSetting, User
from app.main import app


def test_footer_social_links_read_update_and_validate():
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    SystemSetting.__table__.create(engine)

    def database():
        with Session(engine) as session:
            yield session

    route = "/api/v1/site-settings/footer"
    app.dependency_overrides[db] = database
    app.dependency_overrides[current_user] = lambda: User(role="owner")
    try:
        with TestClient(app) as client:
            original = client.get(route).json()
            assert original["footer"]["socials"] == DEFAULT_FOOTER["socials"]

            updated = {
                **original,
                "footer": {
                    **original["footer"],
                    "socials": {
                        **original["footer"]["socials"],
                        "instagram": "https://www.instagram.com/interiorslakshmidurga",
                    },
                },
            }
            response = client.put(route, json=updated)
            assert response.status_code == 200
            assert (
                response.json()["footer"]["socials"]["instagram"]
                == updated["footer"]["socials"]["instagram"]
            )

            invalid = {
                **response.json(),
                "footer": {
                    **response.json()["footer"],
                    "socials": {"facebook": "javascript:alert(1)"},
                },
            }
            assert client.put(route, json=invalid).status_code == 422

        with Session(engine) as session:
            row = session.scalar(select(SystemSetting).where(SystemSetting.key == FOOTER_KEY))
            assert row is not None
            row.value = {
                "revision": row.value["revision"],
                "footer": {
                    key: value for key, value in row.value["footer"].items() if key != "socials"
                },
            }
            session.commit()
        with TestClient(app) as client:
            assert client.get(route).json()["footer"]["socials"] == DEFAULT_FOOTER["socials"]
    finally:
        app.dependency_overrides.clear()
        engine.dispose()
