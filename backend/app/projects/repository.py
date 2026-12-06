import json
from datetime import datetime, timezone
from pathlib import Path

from app.database import connect
from app.projects.ids import generate_project_id


def _now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def _unique_project_id(conn) -> str:
    while True:
        candidate = generate_project_id()
        exists = conn.execute(
            "SELECT 1 FROM projects WHERE id = ?", (candidate,)
        ).fetchone()
        if not exists:
            return candidate


def create_project(path: Path, name: str = "未命名项目") -> dict:
    now = _now()
    with connect(path) as conn:
        project_id = _unique_project_id(conn)
        conn.execute(
            "INSERT INTO projects (id, name, created_at, updated_at) VALUES (?, ?, ?, ?)",
            (project_id, name, now, now),
        )
    return {
        "id": project_id,
        "name": name,
        "created_at": now,
        "updated_at": now,
    }


def get_project(path: Path, project_id: str) -> dict | None:
    with connect(path) as conn:
        row = conn.execute(
            """
            SELECT p.*, (
                SELECT COUNT(*) FROM messages m WHERE m.project_id = p.id
            ) AS message_count
            FROM projects p
            WHERE p.id = ?
            """,
            (project_id,),
        ).fetchone()
    return dict(row) if row else None


def list_projects(path: Path, limit: int = 50) -> list[dict]:
    with connect(path) as conn:
        rows = conn.execute(
            """
            SELECT p.*, (
                SELECT COUNT(*) FROM messages m WHERE m.project_id = p.id
            ) AS message_count
            FROM projects p
            ORDER BY p.updated_at DESC
            LIMIT ?
            """,
            (limit,),
        ).fetchall()
    return [dict(row) for row in rows]


def delete_project(path: Path, project_id: str) -> bool:
    with connect(path) as conn:
        cursor = conn.execute(
            "DELETE FROM projects WHERE id = ?",
            (project_id,),
        )
        deleted = cursor.rowcount > 0
    return deleted


def rename_project(path: Path, project_id: str, name: str) -> bool:
    with connect(path) as conn:
        cursor = conn.execute(
            "UPDATE projects SET name = ?, updated_at = ? WHERE id = ?",
            (name, _now(), project_id),
        )
        renamed = cursor.rowcount > 0
    return renamed


def add_message(
    path: Path,
    project_id: str,
    role: str,
    content: str,
    images: list[str] | None = None,
) -> dict:
    now = _now()
    stored_images = images or []
    with connect(path) as conn:
        cursor = conn.execute(
            "INSERT INTO messages (project_id, role, content, images, created_at) "
            "VALUES (?, ?, ?, ?, ?)",
            (project_id, role, content, json.dumps(stored_images), now),
        )
        message_id = cursor.lastrowid
        conn.execute(
            "UPDATE projects SET updated_at = ? WHERE id = ?",
            (now, project_id),
        )
    return {
        "id": message_id,
        "project_id": project_id,
        "role": role,
        "content": content,
        "images": stored_images,
        "created_at": now,
    }


def is_image_referenced(path: Path, project_id: str, image_path: str) -> bool:
    """检查图片是否已被某条消息引用。"""
    with connect(path) as conn:
        rows = conn.execute(
            "SELECT images FROM messages WHERE project_id = ?", (project_id,)
        ).fetchall()
    for row in rows:
        try:
            images = json.loads(row["images"] or "[]")
        except json.JSONDecodeError:
            continue
        if image_path in images:
            return True
    return False


def list_messages(path: Path, project_id: str) -> list[dict]:
    with connect(path) as conn:
        rows = conn.execute(
            "SELECT role, content, images, created_at FROM messages "
            "WHERE project_id = ? ORDER BY id",
            (project_id,),
        ).fetchall()

    messages: list[dict] = []
    for row in rows:
        message = dict(row)
        try:
            message["images"] = json.loads(message.get("images") or "[]")
        except json.JSONDecodeError:
            message["images"] = []
        messages.append(message)
    return messages
