from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.access_log import AccessLogMiddleware
from app.analytics.router import router as analytics_router
from app.chat.router import router as chat_router
from app.config import get_settings
from app.database import init_db
from app.generation_store import fail_running_jobs
from app.projects.migrations import migrate_project_ids
from app.projects.router import router as projects_router


@asynccontextmanager
async def lifespan(_: FastAPI):
    settings = get_settings()
    init_db(settings.sqlite_path)
    migrate_project_ids(settings.sqlite_path, settings.workspace_dir)
    fail_running_jobs(settings.sqlite_path)
    yield


settings = get_settings()

app = FastAPI(title="MetaDream Chat API", version="0.2.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(AccessLogMiddleware)

app.include_router(chat_router)
app.include_router(analytics_router)
app.include_router(projects_router)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
