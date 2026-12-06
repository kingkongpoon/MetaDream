import sqlite3
from collections.abc import Iterator
from contextlib import contextmanager
from pathlib import Path

SCHEMA = """
CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL DEFAULT '未命名项目',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    images TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_messages_project ON messages (project_id, id);
CREATE INDEX IF NOT EXISTS idx_projects_updated ON projects (updated_at);

CREATE TABLE IF NOT EXISTS generation_jobs (
    project_id TEXT PRIMARY KEY REFERENCES projects(id) ON DELETE CASCADE,
    status TEXT NOT NULL CHECK (status IN ('running', 'done', 'error')),
    detail TEXT,
    reply TEXT,
    started_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS generation_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('reasoning', 'content')),
    content TEXT NOT NULL,
    created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_generation_events_project ON generation_events (project_id, id);
CREATE INDEX IF NOT EXISTS idx_generation_jobs_status ON generation_jobs (status);
"""

# 旧版本使用 conversations + projects(conversation_id) 两张表，这里做一次幂等迁移，
# 统一为 projects(id) + messages(project_id)，原 conversation_id 即现在的 project_id。


def init_db(path: Path) -> None:
    """创建数据库文件和表结构（幂等），并迁移旧版 conversations 表结构。"""
    path.parent.mkdir(parents=True, exist_ok=True)
    with connect(path) as conn:
        legacy = conn.execute(
            "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'conversations'"
        ).fetchone()
        if legacy:
            conn.execute("ALTER TABLE conversations RENAME TO legacy_conversations")
            has_projects = conn.execute(
                "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'projects'"
            ).fetchone()
            if has_projects:
                conn.execute("ALTER TABLE projects RENAME TO legacy_projects")
            else:
                # 极早期版本没有 projects 表，补一张空表便于统一迁移
                conn.execute(
                    "CREATE TABLE legacy_projects (id TEXT, name TEXT, conversation_id TEXT)"
                )
            conn.execute("ALTER TABLE messages RENAME TO legacy_messages")

        conn.executescript(SCHEMA)

        # 旧库补列：图片附件
        columns = {
            row["name"] for row in conn.execute("PRAGMA table_info(messages)").fetchall()
        }
        if "images" not in columns:
            conn.execute("ALTER TABLE messages ADD COLUMN images TEXT NOT NULL DEFAULT '[]'")

        if legacy:
            conn.execute(
                """
                INSERT OR IGNORE INTO projects (id, name, created_at, updated_at)
                SELECT c.id,
                       COALESCE(NULLIF(p.name, ''), NULLIF(c.title, ''), '未命名项目'),
                       c.created_at,
                       c.updated_at
                FROM legacy_conversations c
                LEFT JOIN legacy_projects p ON p.conversation_id = c.id
                """
            )
            conn.execute(
                """
                INSERT INTO messages (id, project_id, role, content, created_at)
                SELECT id, conversation_id, role, content, created_at FROM legacy_messages
                """
            )
            conn.executescript(
                """
                DROP TABLE legacy_messages;
                DROP TABLE legacy_projects;
                DROP TABLE legacy_conversations;
                """
            )


@contextmanager
def connect(path: Path, *, foreign_keys: bool = True) -> Iterator[sqlite3.Connection]:
    conn = sqlite3.connect(path)
    conn.row_factory = sqlite3.Row
    if foreign_keys:
        conn.execute("PRAGMA foreign_keys = ON")
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
