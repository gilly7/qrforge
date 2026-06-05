"""QRForge Python SDK."""

from __future__ import annotations

import json
from typing import Any
from urllib.request import Request, urlopen


class QRForgeClient:
    def __init__(self, api_key: str = "", base_url: str = "http://localhost:3001") -> None:
        self.api_key = api_key
        self.base_url = base_url.rstrip("/")

    def _request(self, method: str, path: str, body: dict[str, Any] | None = None) -> Any:
        data = None if body is None else json.dumps(body).encode()
        headers = {"Content-Type": "application/json"}
        if self.api_key:
            headers["Authorization"] = f"Bearer {self.api_key}"
        req = Request(f"{self.base_url}{path}", data=data, headers=headers, method=method)
        with urlopen(req) as res:
            return json.loads(res.read().decode())

    def create_code(self, **kwargs: Any) -> Any:
        return self._request("POST", "/api/v1/codes", kwargs)

    def create_bulk_job(self, lines: list[str], **kwargs: Any) -> Any:
        return self._request("POST", "/api/v1/jobs/bulk", {"lines": lines, **kwargs})

    def get_analytics(self, short_id: str) -> Any:
        return self._request("GET", f"/api/v1/analytics/{short_id}/summary")
