from fastapi import FastAPI
import os
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.mcp import router as mcp_router
from app.api.v1.validation import router as validation_router
from app.core.metrics import instrument_middleware, metrics_endpoint


def create_app() -> FastAPI:
    app = FastAPI(title="MCP SaaS Platform Backend", version="0.1.0")
    app.middleware("http")(instrument_middleware)

    # CORS for frontend dev server
    frontend_origin = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[frontend_origin],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/health")
    async def health():
        return {"status": "ok"}

    app.add_api_route("/metrics", metrics_endpoint, methods=["GET"])

    app.include_router(mcp_router, prefix="/api/v1")
    app.include_router(validation_router, prefix="/api/v1")
    return app


app = create_app()
