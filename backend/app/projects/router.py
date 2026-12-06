from fastapi import APIRouter, File, Query, Response, UploadFile, status
from fastapi.responses import FileResponse

from app.projects import service
from app.projects.schemas import (
    ProjectDetail,
    ProjectFilesOut,
    ProjectOut,
    ProjectRename,
    UploadOut,
)

router = APIRouter(prefix="/api/projects", tags=["projects"])


@router.post("", response_model=ProjectOut, status_code=status.HTTP_201_CREATED)
def create_project(name: str = Query(default="", max_length=100)) -> ProjectOut:
    return service.create_project(name)


@router.get("", response_model=list[ProjectOut])
def list_projects() -> list[ProjectOut]:
    return service.list_projects()


@router.get("/{project_id}", response_model=ProjectDetail)
def get_project(project_id: str) -> ProjectDetail:
    return service.get_project(project_id)


@router.patch("/{project_id}", response_model=ProjectOut)
def rename_project(project_id: str, payload: ProjectRename) -> ProjectOut:
    return service.rename_project(project_id, payload.name)


@router.post("/{project_id}/clone", response_model=ProjectOut, status_code=status.HTTP_201_CREATED)
def clone_project(project_id: str) -> ProjectOut:
    return service.clone_project(project_id)


@router.get("/{project_id}/files", response_model=ProjectFilesOut)
def list_project_files(project_id: str) -> ProjectFilesOut:
    return ProjectFilesOut(files=service.list_files(project_id))


@router.post(
    "/{project_id}/uploads",
    response_model=UploadOut,
    status_code=status.HTTP_201_CREATED,
)
async def upload_project_image(
    project_id: str, file: UploadFile = File(...)
) -> UploadOut:
    """上传聊天图片，保存到项目工作区 .uploads/ 目录。"""
    return await service.save_image(project_id, file)


@router.get("/{project_id}/uploads/{file_name}", response_class=FileResponse)
def get_project_upload(project_id: str, file_name: str) -> FileResponse:
    path = service.get_upload_file(project_id, file_name)
    return FileResponse(path, headers={"Cache-Control": "no-store"})


@router.delete("/{project_id}/uploads/{file_name}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project_upload(project_id: str, file_name: str) -> Response:
    """删除用户已移除、但尚未发送的图片。"""
    service.delete_upload(project_id, file_name)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.api_route(
    "/{project_id}/preview/{file_path:path}",
    methods=["GET", "HEAD"],
    response_class=FileResponse,
)
def preview_project_file(project_id: str, file_path: str = "") -> FileResponse:
    path = service.get_preview_file(project_id, file_path)
    return FileResponse(path, headers={"Cache-Control": "no-store"})


@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(project_id: str) -> Response:
    service.delete_project(project_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
