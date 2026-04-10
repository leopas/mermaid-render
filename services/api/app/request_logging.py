"""Middleware de request id + linhas de log JSON (CRP-014)."""

from __future__ import annotations

import json
import logging
import uuid
from collections.abc import Awaitable, Callable

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response

LOG = logging.getLogger("mermaid_studio.api")


class RequestIdMiddleware(BaseHTTPMiddleware):
    async def dispatch(
        self, request: Request, call_next: Callable[[Request], Awaitable[Response]]
    ) -> Response:
        raw = request.headers.get("x-request-id") or request.headers.get("X-Request-ID")
        if raw and str(raw).strip():
            rid = str(raw).strip()[:128]
        else:
            rid = str(uuid.uuid4())
        request.state.request_id = rid

        LOG.info(
            json.dumps(
                {
                    "event": "request_started",
                    "request_id": rid,
                    "method": request.method,
                    "path": request.url.path,
                },
                ensure_ascii=False,
            )
        )
        response = await call_next(request)
        response.headers["X-Request-ID"] = rid
        LOG.info(
            json.dumps(
                {
                    "event": "request_finished",
                    "request_id": rid,
                    "status_code": response.status_code,
                },
                ensure_ascii=False,
            )
        )
        return response
