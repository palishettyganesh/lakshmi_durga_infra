from types import SimpleNamespace

import jwt
from fastapi.testclient import TestClient
from pydantic import ValidationError

from app.api import auth
from app.core.config import Settings
from app.main import app


def test_malformed_signed_session_token_returns_401_without_server_error(monkeypatch):
    settings = SimpleNamespace(jwt_secret="test-secret-" + "x" * 24, jwt_issuer="test-issuer")
    monkeypatch.setattr(auth, "get_settings", lambda: settings)
    token = jwt.encode(
        {"sub": "user-id", "iss": settings.jwt_issuer},
        settings.jwt_secret,
        algorithm="HS256",
    )

    def unused_db():
        yield None

    app.dependency_overrides[auth.db] = unused_db
    try:
        with TestClient(app, raise_server_exceptions=False) as client:
            response = client.post("/api/v1/auth/logout", headers={"Authorization": f"Bearer {token}"})
        assert response.status_code == 401
        assert response.json() == {"detail": "Invalid or expired session"}
    finally:
        app.dependency_overrides.clear()


def test_validation_error_does_not_echo_submitted_password():
    sensitive_password = "password-that-must-not-be-in-response"

    def unused_db():
        yield None

    app.dependency_overrides[auth.db] = unused_db
    try:
        with TestClient(app, raise_server_exceptions=False) as client:
            response = client.post(
                "/api/v1/auth/login",
                json={"email": "not-an-email", "password": sensitive_password},
            )
        assert response.status_code == 422
        assert sensitive_password not in response.text
    finally:
        app.dependency_overrides.clear()


def test_unhandled_error_returns_generic_response():
    def raise_internal_error():
        raise RuntimeError("database password at C:\\private\\server\\path")

    app.add_api_route("/_test/security-error", raise_internal_error, methods=["GET"])
    with TestClient(app, raise_server_exceptions=False) as client:
        response = client.get("/_test/security-error")
    assert response.status_code == 500
    assert response.json() == {"detail": "Internal server error"}
    assert "private" not in response.text
    assert response.headers["X-Frame-Options"] == "DENY"


def test_production_settings_require_long_secret_and_verified_database_tls(tmp_path):
    ca_file = tmp_path / "ca.pem"
    ca_file.write_text("test CA", encoding="utf-8")
    common = {
        "db_name": "test_db",
        "db_user": "test_user",
        "db_password": "test_password",
        "jwt_secret": "a" * 64,
        "environment": "production",
        "frontend_origins": "https://example.com",
        "db_ssl_ca": str(ca_file),
    }

    assert Settings(**common).db_ssl_verify_identity is True
    try:
        Settings(**{**common, "jwt_secret": "short"})
    except ValidationError:
        pass
    else:
        raise AssertionError("Production accepted a short JWT secret")

    try:
        Settings(**{**common, "db_ssl_ca": None})
    except ValidationError:
        pass
    else:
        raise AssertionError("Production accepted a database connection without a CA")
