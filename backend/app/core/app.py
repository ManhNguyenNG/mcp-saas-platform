from fastapi import FastAPI

from app.api.v1.mcp import router as mcp_router
from app.core.metrics import instrument_middleware, metrics_endpoint


def create_app() -> FastAPI:
    app = FastAPI(title="MCP SaaS Platform Backend", version="0.1.0")
    app.middleware("http")(instrument_middleware)

    @app.get("/health")
    async def health():
        return {"status": "ok"}

    app.add_api_route("/metrics", metrics_endpoint, methods=["GET"])

    app.include_router(mcp_router, prefix="/api/v1")
    return app


app = create_app()
