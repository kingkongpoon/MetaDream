from pydantic import BaseModel, Field

from app.projects.schemas import ProjectOut


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=8000)
    project_id: str | None = Field(
        default=None,
        description="不传则自动创建新项目",
    )
    images: list[str] = Field(
        default_factory=list,
        max_length=6,
        description="已上传图片在工作区内的路径，如 .uploads/xxx.png",
    )


class ChatResponse(BaseModel):
    project_id: str
    reply: str
    project: ProjectOut | None = None
