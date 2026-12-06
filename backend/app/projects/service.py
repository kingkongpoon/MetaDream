import shutil
import os
import uuid
from pathlib import Path

from fastapi import HTTPException, UploadFile

from app.config import get_settings
from app.generation_store import is_running
from app.projects import repository
from app.projects.schemas import ProjectDetail, ProjectOut, UploadOut
from app.workspace import ensure_workspace, project_workspace, resolve_in_workspace

UPLOAD_DIR = ".uploads"
MAX_IMAGE_BYTES = 8 * 1024 * 1024
MAX_LISTED_FILES = 500
IMAGE_SUFFIXES = {".png", ".jpg", ".jpeg", ".webp", ".gif"}
MIME_SUFFIXES = {
    "image/png": ".png",
    "image/jpeg": ".jpg",
    "image/webp": ".webp",
    "image/gif": ".gif",
}


def _db():
    return get_settings().sqlite_path


def _has_preview(project_id: str) -> bool:
    """项目 workspace 中是否存在可直接展示的 index.html。"""
    try:
        return resolve_in_workspace(project_id, "index.html", create=False).is_file()
    except ValueError:
        return False


def list_files(project_id: str) -> list[dict]:
    """列出项目 workspace 中的文件，跳过隐藏目录和隐藏文件。"""
    if repository.get_project(_db(), project_id) is None:
        raise HTTPException(status_code=404, detail="项目不存在")

    base = resolve_in_workspace(project_id, ".", create=False)
    if not base.is_dir():
        return []

    files: list[dict] = []
    for current, dirs, names in os.walk(base):
        dirs[:] = sorted(name for name in dirs if not name.startswith("."))
        current_path = Path(current)
        for name in sorted(names):
            if name.startswith("."):
                continue
            target = current_path / name
            if not target.is_file() or target.is_symlink():
                continue
            files.append(
                {
                    "path": target.relative_to(base).as_posix(),
                    "size": target.stat().st_size,
                }
            )
            if len(files) >= MAX_LISTED_FILES:
                return files
    return files


def create_project(name: str = "") -> ProjectOut:
    row = repository.create_project(_db(), name.strip() or "未命名项目")
    ensure_workspace(row["id"])
    return ProjectOut(**row, has_preview=_has_preview(row["id"]))


def list_projects() -> list[ProjectOut]:
    return [
        ProjectOut(**row, has_preview=_has_preview(row["id"]))
        for row in repository.list_projects(_db())
    ]


def get_project(project_id: str) -> ProjectDetail:
    project = repository.get_project(_db(), project_id)
    if project is None:
        raise HTTPException(status_code=404, detail="项目不存在")
    return ProjectDetail(
        **project,
        has_preview=_has_preview(project_id),
        generating=is_running(_db(), project_id),
        messages=repository.list_messages(_db(), project_id),
    )


def rename_project(project_id: str, name: str) -> ProjectOut:
    new_name = name.strip()
    if not new_name:
        raise HTTPException(status_code=400, detail="项目名称不能为空")
    if len(new_name) > 100:
        raise HTTPException(status_code=400, detail="项目名称最多 100 个字符")

    path = _db()
    if not repository.rename_project(path, project_id, new_name):
        raise HTTPException(status_code=404, detail="项目不存在")

    project = repository.get_project(path, project_id)
    return ProjectOut(**project, has_preview=_has_preview(project_id))


def get_preview_file(project_id: str, file_path: str = "") -> Path:
    relative = file_path or "index.html"
    if Path(relative).is_absolute():
        raise HTTPException(status_code=400, detail="预览文件必须使用相对路径")

    try:
        target = resolve_in_workspace(project_id, relative, create=False)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    get_project(project_id)
    if not target.is_file():
        raise HTTPException(status_code=404, detail="预览文件不存在")
    return target


async def save_image(project_id: str, file: UploadFile) -> UploadOut:
    """保存用户粘贴的图片到项目工作区 .uploads/ 目录。"""
    get_project(project_id)

    content_type = (file.content_type or "").lower()
    if not content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="只支持上传图片文件")

    suffix = Path(file.filename or "").suffix.lower()
    if suffix not in IMAGE_SUFFIXES:
        suffix = MIME_SUFFIXES.get(content_type, ".png")

    data = await file.read(MAX_IMAGE_BYTES + 1)
    if not data:
        raise HTTPException(status_code=400, detail="图片内容为空")
    if len(data) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=413, detail="图片过大，最大支持 8MB")

    name = f"{uuid.uuid4().hex}{suffix}"
    target = resolve_in_workspace(project_id, f"{UPLOAD_DIR}/{name}")
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(data)
    return UploadOut(
        path=f"{UPLOAD_DIR}/{name}",
        url=f"/api/projects/{project_id}/uploads/{name}",
    )


def get_upload_file(project_id: str, file_name: str) -> Path:
    if not file_name or "/" in file_name or "\\" in file_name:
        raise HTTPException(status_code=400, detail="非法的文件名")

    get_project(project_id)
    target = resolve_in_workspace(
        project_id, f"{UPLOAD_DIR}/{file_name}", create=False
    )
    if not target.is_file():
        raise HTTPException(status_code=404, detail="图片不存在")
    return target


def delete_upload(project_id: str, file_name: str) -> None:
    """删除尚未发送的图片；已被消息引用的图片不允许删除。"""
    target = get_upload_file(project_id, file_name)
    if repository.is_image_referenced(
        get_settings().sqlite_path, project_id, f"{UPLOAD_DIR}/{file_name}"
    ):
        raise HTTPException(status_code=409, detail="图片已被消息使用，无法删除")
    target.unlink(missing_ok=True)


def clone_project(project_id: str) -> ProjectOut:
    """复制项目记录与 workspace 文件，生成一个可继续对话的副本。"""
    source = repository.get_project(_db(), project_id)
    if source is None:
        raise HTTPException(status_code=404, detail="项目不存在")

    clone = create_project(f"{source['name']} 副本")

    src_dir = project_workspace(project_id)
    dst_dir = ensure_workspace(clone.id)
    if src_dir.is_dir():
        for item in src_dir.iterdir():
            target = dst_dir / item.name
            if item.is_dir():
                shutil.copytree(item, target)
            else:
                shutil.copy2(item, target)

    return ProjectOut(
        id=clone.id,
        name=clone.name,
        created_at=clone.created_at,
        updated_at=clone.updated_at,
        has_preview=_has_preview(clone.id),
        message_count=0,
    )


def delete_project(project_id: str) -> None:
    if not repository.delete_project(_db(), project_id):
        raise HTTPException(status_code=404, detail="项目不存在")
    shutil.rmtree(project_workspace(project_id), ignore_errors=True)
