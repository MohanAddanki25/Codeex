import sys
from pathlib import Path
from unittest.mock import AsyncMock, patch
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "backend"))
import main  # noqa: E402
import config  # noqa: E402

client = TestClient(main.app)


def test_health_and_security_headers():
    r = client.get("/api/health")
    assert r.status_code == 200
    data = r.json()
    assert data["status"] == "ok"
    assert set(["java", "python", "c", "cpp", "javascript"]).issubset(set(data["languages"]))
    assert r.headers["x-content-type-options"] == "nosniff"
    assert r.headers["x-frame-options"] == "DENY"


def test_run_validation():
    r = client.post("/api/run", json={"language": "ruby", "source": "puts 1"})
    assert r.status_code == 400
    r = client.post("/api/run", json={"language": "python", "source": "   "})
    assert r.status_code == 400


def test_run_mocked_execution():
    mock_res = {
        "status": "Accepted",
        "status_id": 3,
        "time": "0.02",
        "memory": 3200,
        "stdout": "Hello, World!\n",
        "stderr": "",
        "compile_output": "",
        "message": "",
    }
    with patch("compiler.execute", new=AsyncMock(return_value=mock_res)):
        for lang in ("java", "python", "c", "cpp", "javascript"):
            r = client.post("/api/run", json={"language": lang, "source": "code", "stdin": "42"})
            assert r.status_code == 200
            assert r.json()["stdout"] == "Hello, World!\n"


def test_run_timeout():
    with patch("compiler.execute", new=AsyncMock(side_effect=TimeoutError)):
        r = client.post("/api/run", json={"language": "python", "source": "while True: pass"})
        assert r.status_code == 504


def test_ai_unconfigured():
    old_key = config.GEMINI_API_KEY
    config.GEMINI_API_KEY = ""
    try:
        r = client.post("/api/ai", json={"action": "explain", "language": "python", "source": "print(1)"})
        assert r.status_code == 503
    finally:
        config.GEMINI_API_KEY = old_key
