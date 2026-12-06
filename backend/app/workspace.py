from pathlib import Path

from app.config import get_settings
from app.projects.ids import is_valid_project_id


def workspace_root() -> Path:
    root = get_settings().workspace_dir
    root.mkdir(parents=True, exist_ok=True)
    return root


def project_workspace(project_id: str) -> Path:
    # project_id 由服务端生成（10 位小写字母数字），这里再校验一次，防止路径注入
    if not is_valid_project_id(project_id):
        raise ValueError("非法的 project_id")
    return workspace_root() / project_id


def ensure_workspace(project_id: str) -> Path:
    """确保当前项目的工作目录存在并返回其路径。"""
    path = project_workspace(project_id)
    path.mkdir(parents=True, exist_ok=True)
    return path


def resolve_in_workspace(project_id: str, relative: str = ".", *, create: bool = True) -> Path:
    """把相对路径解析到项目工作目录内，越界路径直接拒绝。"""
    base = (ensure_workspace(project_id) if create else project_workspace(project_id)).resolve()
    candidate = Path(relative)
    target = (candidate if candidate.is_absolute() else base / candidate).resolve()
    if target != base and base not in target.parents:
        raise ValueError("路径超出当前项目工作目录")
    return target
