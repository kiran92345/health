import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')
TEST_DEVICE_ID = "test-device-12345"


# Health check
class TestHealthCheck:
    def test_api_root(self):
        r = requests.get(f"{BASE_URL}/api/")
        assert r.status_code == 200
        assert "message" in r.json()


# History endpoints
class TestHistory:
    def test_get_history_returns_array(self):
        r = requests.get(f"{BASE_URL}/api/history/{TEST_DEVICE_ID}")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)

    def test_clear_history(self):
        r = requests.delete(f"{BASE_URL}/api/history/{TEST_DEVICE_ID}")
        assert r.status_code == 200
        assert r.json().get("success") is True

    def test_history_empty_after_clear(self):
        r = requests.get(f"{BASE_URL}/api/history/{TEST_DEVICE_ID}")
        assert r.status_code == 200
        assert r.json() == []


# Analyze endpoint - structure validation only (no AI call to save time)
class TestAnalyzeEndpoint:
    def test_analyze_missing_fields_returns_422(self):
        r = requests.post(f"{BASE_URL}/api/analyze", json={})
        assert r.status_code == 422

    def test_analyze_with_valid_symptoms(self):
        """Test actual AI analysis with simple symptoms"""
        payload = {
            "symptoms_text": "headache, fever",
            "symptoms": [
                {"name": "headache", "category": "major", "days": 2},
                {"name": "fever", "category": "major", "days": 1}
            ],
            "language": "english",
            "user_name": "Test User",
            "device_id": TEST_DEVICE_ID
        }
        r = requests.post(f"{BASE_URL}/api/analyze", json=payload, timeout=30)
        assert r.status_code == 200
        data = r.json()
        assert "predicted_diseases" in data
        assert isinstance(data["predicted_diseases"], list)
        assert len(data["predicted_diseases"]) > 0

        disease = data["predicted_diseases"][0]
        assert "name" in disease
        assert "confidence_score" in disease
        assert "indication_level" in disease
        assert "foods_to_eat" in disease
        assert "foods_to_avoid" in disease
        assert "precautions" in disease
        assert "when_to_consult_doctor" in disease

    def test_analyze_persists_to_history(self):
        """Verify analysis result saved to MongoDB"""
        r = requests.get(f"{BASE_URL}/api/history/{TEST_DEVICE_ID}")
        assert r.status_code == 200
        history = r.json()
        assert len(history) >= 1
        item = history[0]
        assert "symptoms_text" in item
        assert "predicted_diseases" in item
        assert item["device_id"] == TEST_DEVICE_ID

    def test_delete_history_item(self):
        r = requests.get(f"{BASE_URL}/api/history/{TEST_DEVICE_ID}")
        history = r.json()
        if len(history) > 0:
            item_id = history[0]["id"]
            del_r = requests.delete(f"{BASE_URL}/api/history/{TEST_DEVICE_ID}/{item_id}")
            assert del_r.status_code == 200
            assert del_r.json().get("success") is True

    def test_delete_nonexistent_item_returns_404(self):
        r = requests.delete(f"{BASE_URL}/api/history/{TEST_DEVICE_ID}/nonexistent-id")
        assert r.status_code == 404
