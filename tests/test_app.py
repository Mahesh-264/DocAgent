import json
import unittest
from pathlib import Path
from unittest.mock import patch, AsyncMock
from fastapi.testclient import TestClient
import app

class AgentTests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app.app)
        self.example = json.loads((Path(__file__).resolve().parents[1] / "example.json").read_text())

    def test_health_and_ui(self):
        self.assertEqual(self.client.get("/api/health").json()["status"], "ok")
        self.assertEqual(self.client.get("/").status_code, 200)
        self.assertIn("fields", self.client.get("/api/config").json())
        self.assertEqual(self.client.get("/static/app.js").status_code, 200)

    def test_local_example(self):
        response = self.client.post("/api/analyze", data={"fields":json.dumps(self.example),"mode":"local"})
        self.assertEqual(response.status_code, 200, response.text)
        result = response.json()
        self.assertEqual(result["mode"], "local")
        self.assertTrue(result["summary"])
        self.assertTrue(result["sections"])

    def test_bad_json_and_mode(self):
        response = self.client.post("/api/analyze", data={"fields":"[","mode":"local"})
        self.assertEqual(response.status_code, 400)
        response = self.client.post("/api/analyze", data={"fields":"{}","mode":"bad"})
        self.assertEqual(response.status_code, 400)

    def test_no_key(self):
        with patch.object(app,"KEY",""):
            response = self.client.post("/api/analyze", data={"fields":json.dumps(self.example),"mode":"ai"})
        self.assertEqual(response.status_code, 400)

    def test_gemini_mock(self):
        import httpx
        payload = {"candidates":[{"content":{"parts":[{"text":json.dumps({"report":"Mock analysis","artifacts":[{"filename":"review.txt","content":"review"}]})}]}}]}
        fake = AsyncMock()
        fake.post.return_value = httpx.Response(200,json=payload)
        fake.__aenter__.return_value = fake
        with patch.object(app,"KEY","test-key"), patch.object(app.httpx,"AsyncClient",return_value=fake):
            response = self.client.post("/api/analyze", data={"fields":json.dumps(self.example),"mode":"ai"})
        self.assertEqual(response.status_code,200,response.text)
        body=response.json()
        self.assertEqual(body["sections"][-1]["body"],"Mock analysis")
        self.assertEqual(body["artifacts"][-1]["filename"],"ai-review.txt")
        self.assertEqual(fake.post.call_args.kwargs["headers"]["x-goog-api-key"],"test-key")

    def test_cross_origin_blocked(self):
        response=self.client.post("/api/analyze", headers={"Origin":"https://other.example"},data={"fields":"{}"})
        self.assertEqual(response.status_code,403)

if __name__ == "__main__":
    unittest.main()
