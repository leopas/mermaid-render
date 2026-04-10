from __future__ import annotations

import asyncio
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.database import Base, engine
from app.request_logging import RequestIdMiddleware
from app.routers import projects, renders, templates

logging.basicConfig(level=logging.INFO, format="%(message)s")

# Garante que os mapeamentos ORM estão registados
from app import models  # noqa: F401


@asynccontextmanager
async def lifespan(app: FastAPI):
    await asyncio.to_thread(Base.metadata.create_all, bind=engine)
    yield


app = FastAPI(
    title="Mermaid Studio API",
    version="0.2.0",
    lifespan=lifespan,
    description="Backend opcional: projetos, templates e histórico de render (CRP-011).",
)

app.include_router(projects.router, prefix="/api")
app.include_router(templates.router, prefix="/api")
app.include_router(renders.router, prefix="/api")

app.add_middleware(RequestIdMiddleware)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
