from pathlib import Path

from app.database import connect
from app.projects.ids import generate_project_id, is_valid_project_id


def migrate_project_ids(sqlite_path: Path, workspace_dir: Path) -> None:
    """把旧版 project_id 统一迁移为 10 位短 id，并同步重命名工作目录。"""
    if not sqlite_path.is_file():
        return

    with connect(sqlite_path, foreign_keys=False) as conn:
        rows = conn.execute("SELECT id FROM projects").fetchall()
        used = {row["id"] for row in rows if is_valid_project_id(row["id"])}

        for row in rows:
            old_id = row["id"]
            if is_valid_project_id(old_id):
                continue

            new_id = _unique_id(used, workspace_dir)
            if not _rename_workspace(workspace_dir, old_id, new_id):
                continue

            used.add(new_id)
            conn.execute("UPDATE projects SET id = ? WHERE id = ?", (new_id, old_id))
            conn.execute(
                "UPDATE messages SET project_id = ? WHERE project_id = ?",
                (new_id, old_id),
            )
            conn.execute(
                "UPDATE generation_jobs SET project_id = ? WHERE project_id = ?",
                (new_id, old_id),
            )
            conn.execute(
                "UPDATE generation_events SET project_id = ? WHERE project_id = ?",
                (new_id, old_id),
            )


def _unique_id(used: set[str], workspace_dir: Path) -> str:
    while True:
        candidate = generate_project_id()
        if candidate not in used and not (workspace_dir / candidate).exists():
            return candidate


def _rename_workspace(workspace_dir: Path, old_id: str, new_id: str) -> bool:
    """重命名旧工作目录；目录不存在视为成功，重命名失败则保留旧 id。"""
    if not old_id or Path(old_id).name != old_id:
        return False

    source = workspace_dir / old_id
    if not source.is_dir():
        return True

    target = workspace_dir / new_id
    if target.exists():
        return False

    try:
        source.rename(target)
    except OSError:
        return False
    return True
