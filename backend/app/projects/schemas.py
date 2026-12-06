from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class MessageOut(BaseModel):
    role: Literal["user", "assistant"]
    content: str
    images: list[str] = []
    created_at: datetime


class ProjectOut(BaseModel):
    id: str
    name: str
    created_at: datetime
    updated_at: datetime
    has_preview: bool = False
    message_count: int = 0


class ProjectDetail(ProjectOut):
    messages: list[MessageOut]
    generating: bool = False


class UploadOut(BaseModel):
    path: str
    url: str


class ProjectRename(BaseModel):
    name: str = Field(min_length=1, max_length=100)


class ProjectFileOut(BaseModel):
    path: str
    size: int


class ProjectFilesOut(BaseModel):
    files: list[ProjectFileOut]
