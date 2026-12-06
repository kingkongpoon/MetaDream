import asyncio
import contextlib
import json
import time
from collections.abc import AsyncIterator
from pathlib import Path

from fastapi import HTTPException

from app import generation_store
from app.agent import run_agent, stream_agent
from app.agent_runtime import AgentNotConfiguredError
from app.chat.schemas import ChatRequest, ChatResponse
from app.config import get_settings
from app.projects import repository
from app.projects.schemas import ProjectOut
from app.workspace import ensure_workspace, resolve_in_workspace

FLUSH_INTERVAL_SECONDS = 0.2
HEARTBEAT_SECONDS = 15
UPLOAD_PREFIX = ".uploads/"

_running_tasks: dict[str, asyncio.Task] = {}


def _db():
    return get_settings().sqlite_path


def _project_name_from(message: str) -> str:
    """取聊天内容前 10 个字符作为项目名。"""
    text = message.strip().replace("\n", " ")
    return text[:10] or "未命名项目"


def _resolve_project(payload: ChatRequest) -> tuple[Path, dict]:
    """定位或创建项目，并确保工作目录存在（不写入用户消息）。"""
    path = _db()

    if payload.project_id:
        project = repository.get_project(path, payload.project_id)
        if project is None:
            raise HTTPException(status_code=404, detail="项目不存在")
    else:
        project = repository.create_project(path, _project_name_from(payload.message))

    # 项目与对话共用同一个 project_id，工作目录为 workspace/<project_id>
    ensure_workspace(project["id"])
    return path, project


def _history(path: Path, project_id: str) -> list[tuple[str, str]]:
    history: list[tuple[str, str]] = []
    for message in repository.list_messages(path, project_id):
        content = message["content"]
        images = message.get("images") or []
        if images:
            content = f"{content}\n\n[用户上传的图片：{', '.join(images)}]"
        history.append((message["role"], content))
    return history


def _validate_images(project_id: str, images: list[str]) -> list[str]:
    """校验图片均来自该项目的 .uploads/ 目录且真实存在。"""
    valid: list[str] = []
    for raw in images:
        path = raw.strip().replace("\\", "/")
        name = path[len(UPLOAD_PREFIX) :] if path.startswith(UPLOAD_PREFIX) else ""
        if not name or "/" in name:
            raise HTTPException(status_code=400, detail="图片路径无效")
        try:
            target = resolve_in_workspace(project_id, path, create=False)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail="图片路径无效") from exc
        if not target.is_file():
            raise HTTPException(status_code=400, detail="图片不存在，请重新上传")
        valid.append(path)
    return valid


def _stream_event(event_type: str, **data) -> str:
    return json.dumps({"type": event_type, **data}, ensure_ascii=False) + "\n"


def send_message(payload: ChatRequest) -> ChatResponse:
    path, project = _resolve_project(payload)
    project_id = project["id"]
    images = _validate_images(project_id, payload.images)
    repository.add_message(path, project_id, "user", payload.message, images=images)

    try:
        reply = run_agent(_history(path, project_id), project_id)
    except AgentNotConfiguredError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"模型调用失败：{exc}") from exc

    repository.add_message(path, project_id, "assistant", reply)
    return ChatResponse(
        project_id=project_id,
        reply=reply,
        project=ProjectOut(**project),
    )


async def _heartbeat(project_id: str) -> None:
    path = _db()
    while True:
        await asyncio.sleep(HEARTBEAT_SECONDS)
        generation_store.touch_job(path, project_id)


async def _run_generation(project_id: str, history: list[tuple[str, str]]) -> None:
    """后台生成任务：与 HTTP 连接解耦，断线后仍继续执行并落库。"""
    path = _db()
    reply_parts: list[str] = []
    pending: list[tuple[str, str]] = []
    last_flush = time.monotonic()
    heartbeat = asyncio.create_task(_heartbeat(project_id))

    def flush(force: bool = False) -> None:
        nonlocal last_flush
        if not pending:
            return
        if force or time.monotonic() - last_flush >= FLUSH_INTERVAL_SECONDS:
            generation_store.add_events(path, project_id, list(pending))
            pending.clear()
            last_flush = time.monotonic()

    try:
        async for event_type, text in stream_agent(history, project_id):
            pending.append((event_type, text))
            if event_type == "content":
                reply_parts.append(text)
            flush()

        flush(force=True)
        reply = "".join(reply_parts).strip()
        if not reply:
            raise ValueError("模型返回了空回复")

        repository.add_message(path, project_id, "assistant", reply)
        generation_store.finish_job(path, project_id, "done", reply=reply)
    except asyncio.CancelledError:
        flush(force=True)
        generation_store.finish_job(
            path, project_id, "error", detail="生成已取消，请重新发送。"
        )
        raise
    except AgentNotConfiguredError as exc:
        flush(force=True)
        generation_store.finish_job(path, project_id, "error", detail=str(exc))
    except Exception as exc:
        flush(force=True)
        generation_store.finish_job(
            path, project_id, "error", detail=f"模型调用失败：{exc}"
        )
    finally:
        heartbeat.cancel()
        with contextlib.suppress(asyncio.CancelledError):
            await heartbeat
        _running_tasks.pop(project_id, None)


def _start_generation(project_id: str, history: list[tuple[str, str]]) -> None:
    _running_tasks[project_id] = asyncio.create_task(
        _run_generation(project_id, history)
    )


async def _tail_generation(project_id: str, after: int = 0) -> AsyncIterator[str]:
    """轮询数据库中的生成事件并转发；多个连接/刷新后的新连接都可订阅。"""
    path = _db()
    last = after

    while True:
        for event in generation_store.list_events(path, project_id, last):
            last = event["id"]
            yield _stream_event(event["type"], content=event["content"])

        job = generation_store.get_job(path, project_id)
        if job is None:
            yield _stream_event("error", detail="未找到该对话的生成任务。")
            return

        if job["status"] == "running":
            if generation_store.is_stale(job):
                generation_store.finish_job(
                    path, project_id, "error", detail="生成任务已中断，请重新发送。"
                )
                continue
            await asyncio.sleep(0.15)
            continue

        # done/error 前先把可能刚写入的剩余事件读干净
        if generation_store.list_events(path, project_id, last):
            continue

        if job["status"] == "done":
            project = repository.get_project(path, project_id)
            yield _stream_event(
                "done",
                project_id=project_id,
                reply=job["reply"] or "",
                project=ProjectOut(**project).model_dump(mode="json")
                if project
                else None,
            )
        else:
            yield _stream_event("error", detail=job["detail"] or "生成失败，请重试。")
        return


async def stream_message(payload: ChatRequest):
    """提交一条消息：启动后台生成任务，并返回订阅该任务的流。"""
    path, project = _resolve_project(payload)
    project_id = project["id"]
    images = _validate_images(project_id, payload.images)

    if not generation_store.try_start_job(path, project_id):
        raise HTTPException(status_code=409, detail="该项目正在生成回复，请稍候。")

    repository.add_message(path, project_id, "user", payload.message, images=images)
    _start_generation(project_id, _history(path, project_id))
    return _tail_generation(project_id)


def resume_stream(project_id: str, after: int = 0):
    """断线/刷新后重新订阅当前项目的生成任务。"""
    path = _db()
    if repository.get_project(path, project_id) is None:
        raise HTTPException(status_code=404, detail="项目不存在")
    if generation_store.get_job(path, project_id) is None:
        raise HTTPException(status_code=404, detail="该项目没有生成任务")
    return _tail_generation(project_id, after)
