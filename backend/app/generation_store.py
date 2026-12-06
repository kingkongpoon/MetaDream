from datetime import datetime, timezone
from pathlib import Path

from app.database import connect

STALE_SECONDS = 60


def _now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def _now_dt() -> datetime:
    return datetime.now(timezone.utc)


def try_start_job(path: Path, project_id: str) -> bool:
    """原子地开始一次生成；已有 running 任务时返回 False。"""
    now = _now()
    with connect(path) as conn:
        row = conn.execute(
            "SELECT status, updated_at FROM generation_jobs WHERE project_id = ?",
            (project_id,),
        ).fetchone()
        if row and row["status"] == "running" and not is_stale(dict(row)):
            return False
        conn.execute(
            "DELETE FROM generation_events WHERE project_id = ?", (project_id,)
        )
        conn.execute(
            """
            INSERT INTO generation_jobs
                (project_id, status, detail, reply, started_at, updated_at)
            VALUES (?, 'running', NULL, NULL, ?, ?)
            ON CONFLICT(project_id) DO UPDATE SET
                status = 'running',
                detail = NULL,
                reply = NULL,
                started_at = excluded.started_at,
                updated_at = excluded.updated_at
            """,
            (project_id, now, now),
        )
    return True


def touch_job(path: Path, project_id: str) -> None:
    """刷新任务心跳，供断线重连时判断任务是否仍然存活。"""
    with connect(path) as conn:
        conn.execute(
            "UPDATE generation_jobs SET updated_at = ? WHERE project_id = ?",
            (_now(), project_id),
        )


def add_events(path: Path, project_id: str, events: list[tuple[str, str]]) -> None:
    if not events:
        return
    now = _now()
    with connect(path) as conn:
        conn.executemany(
            "INSERT INTO generation_events (project_id, type, content, created_at) "
            "VALUES (?, ?, ?, ?)",
            [(project_id, event_type, content, now) for event_type, content in events],
        )
        conn.execute(
            "UPDATE generation_jobs SET updated_at = ? WHERE project_id = ?",
            (now, project_id),
        )


def list_events(path: Path, project_id: str, after: int = 0) -> list[dict]:
    with connect(path) as conn:
        rows = conn.execute(
            "SELECT id, type, content FROM generation_events "
            "WHERE project_id = ? AND id > ? ORDER BY id",
            (project_id, after),
        ).fetchall()
    return [dict(row) for row in rows]


def get_job(path: Path, project_id: str) -> dict | None:
    with connect(path) as conn:
        row = conn.execute(
            "SELECT status, detail, reply, started_at, updated_at "
            "FROM generation_jobs WHERE project_id = ?",
            (project_id,),
        ).fetchone()
    return dict(row) if row else None


def is_running(path: Path, project_id: str) -> bool:
    job = get_job(path, project_id)
    return bool(job and job["status"] == "running")


def is_stale(job: dict) -> bool:
    """running 任务长时间没有心跳，说明执行进程已退出。"""
    try:
        updated = datetime.fromisoformat(job["updated_at"])
    except (KeyError, TypeError, ValueError):
        return False
    return (_now_dt() - updated).total_seconds() > STALE_SECONDS


def finish_job(
    path: Path,
    project_id: str,
    status: str,
    *,
    detail: str | None = None,
    reply: str | None = None,
) -> None:
    with connect(path) as conn:
        conn.execute(
            "UPDATE generation_jobs SET status = ?, detail = ?, reply = ?, updated_at = ? "
            "WHERE project_id = ?",
            (status, detail, reply, _now(), project_id),
        )


def fail_running_jobs(path: Path) -> None:
    """服务启动时清理上一个进程遗留的 running 任务。"""
    with connect(path) as conn:
        conn.execute(
            "UPDATE generation_jobs SET status = 'error', detail = ?, updated_at = ? "
            "WHERE status = 'running'",
            ("服务重启导致生成中断，请重新发送。", _now()),
        )
