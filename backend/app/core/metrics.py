from __future__ import annotations

import time
from typing import Callable

from prometheus_client import (
    Counter,
    Histogram,
    CollectorRegistry,
    CONTENT_TYPE_LATEST,
    generate_latest,
)
from fastapi import Request, Response

registry = CollectorRegistry()
http_requests_total = Counter(
    "http_requests_total",
    "Total HTTP requests",
    ["method", "path", "status"],
    registry=registry,
)
http_request_duration_seconds = Histogram(
    "http_request_duration_seconds",
    "HTTP request duration in seconds",
    ["method", "path"],
    registry=registry,
)


async def instrument_middleware(request: Request, call_next: Callable):
    method = request.method
    path = request.url.path
    start = time.time()
    response: Response = await call_next(request)
    elapsed = time.time() - start
    http_request_duration_seconds.labels(method=method, path=path).observe(elapsed)
    http_requests_total.labels(method=method, path=path, status=str(response.status_code)).inc()
    return response


async def metrics_endpoint() -> Response:
    return Response(content=generate_latest(registry), media_type=CONTENT_TYPE_LATEST)
