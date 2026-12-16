from fastapi.testclient import TestClient
from app.main import app
def test_health():
    response = TestClient(app).get("/api/v1/health")
    assert response.status_code == 200 and response.json()["status"] == "ok"
    assert response.headers["X-Content-Type-Options"] == "nosniff"
    assert response.headers["X-Frame-Options"] == "DENY"
