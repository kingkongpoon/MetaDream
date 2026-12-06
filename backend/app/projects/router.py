import re

from fastapi import APIRouter, File, Query, Response, UploadFile, status
from fastapi.responses import FileResponse, HTMLResponse

from app.projects import service
from app.projects.schemas import (
    ProjectDetail,
    ProjectFilesOut,
    ProjectOut,
    ProjectRename,
    UploadOut,
)

router = APIRouter(prefix="/api/projects", tags=["projects"])

# 沙箱预览禁用部分同源 API，提供安全的内存存储和 Service Worker 兼容层。
PREVIEW_SANDBOX_SHIM = """<script>
(() => {
  function memoryStorage() {
    const data = new Map();
    return {
      get length() { return data.size; },
      key(index) { return [...data.keys()][index] ?? null; },
      getItem(key) {
        const name = String(key);
        return data.has(name) ? data.get(name) : null;
      },
      setItem(key, value) { data.set(String(key), String(value)); },
      removeItem(key) { data.delete(String(key)); },
      clear() { data.clear(); },
    };
  }

  for (const name of ["localStorage", "sessionStorage"]) {
    try {
      window[name];
    } catch {
      Object.defineProperty(window, name, {
        configurable: true,
        value: memoryStorage(),
      });
    }
  }

  try {
    navigator.serviceWorker;
  } catch {
    Object.defineProperty(navigator, "serviceWorker", {
      configurable: true,
      value: {
        controller: null,
        ready: new Promise(() => {}),
        register: () => Promise.resolve({ scope: document.baseURI }),
        getRegistration: () => Promise.resolve(undefined),
        getRegistrations: () => Promise.resolve([]),
        addEventListener() {},
        removeEventListener() {},
      },
    });
  }
})();
</script>"""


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
    response_class=Response,
)
def preview_project_file(project_id: str, file_path: str = "") -> Response:
    path = service.get_preview_file(project_id, file_path)
    headers = {"Cache-Control": "no-store"}
    if path.suffix.lower() not in {".html", ".htm"}:
        return FileResponse(path, headers=headers)

    html = path.read_text(encoding="utf-8", errors="replace")
    head = re.search(r"<head(?:\s[^>]*)?>", html, flags=re.IGNORECASE)
    if head:
        html = f"{html[:head.end()]}{PREVIEW_SANDBOX_SHIM}{html[head.end():]}"
    else:
        html = PREVIEW_SANDBOX_SHIM + html
    return HTMLResponse(html, headers=headers)


@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(project_id: str) -> Response:
    service.delete_project(project_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
