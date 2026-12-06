import subprocess

from langchain_core.tools import tool

from app.workspace import ensure_workspace, resolve_in_workspace

MAX_OUTPUT = 8000
MAX_READ = 200_000


def _truncate(text: str, limit: int = MAX_OUTPUT) -> str:
    if len(text) <= limit:
        return text
    return text[:limit] + f"\n…（输出过长已截断，共 {len(text)} 字符）"


def build_tools(project_id: str) -> list:
    """构建绑定到指定项目工作目录的工具集，所有文件与命令都限定在该目录内。"""

    @tool
    def write_file(path: str, content: str) -> str:
        """在当前项目工作目录内写入文件。path 为相对路径，会自动创建父目录。"""
        try:
            target = resolve_in_workspace(project_id, path)
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(content, encoding="utf-8")
            return f"已写入文件：{path}"
        except Exception as exc:
            return f"写入失败：{exc}"

    @tool
    def read_file(path: str) -> str:
        """读取当前项目工作目录内的文本文件内容。"""
        try:
            target = resolve_in_workspace(project_id, path)
            data = target.read_text(encoding="utf-8", errors="replace")
            return _truncate(data, MAX_READ)
        except Exception as exc:
            return f"读取失败：{exc}"

    @tool
    def list_files(path: str = ".") -> str:
        """列出当前项目工作目录内指定子目录的文件与文件夹。"""
        try:
            target = resolve_in_workspace(project_id, path)
            entries = sorted(target.iterdir())
            if not entries:
                return "（空目录）"
            lines = [
                ("[目录] " if entry.is_dir() else "[文件] ") + entry.name
                for entry in entries[:200]
            ]
            return "\n".join(lines)
        except Exception as exc:
            return f"列目录失败：{exc}"

    @tool
    def run_command(command: str) -> str:
        """在当前项目工作目录内执行 shell 命令，工作目录固定为该目录，超时 120 秒。"""
        base = ensure_workspace(project_id)
        try:
            result = subprocess.run(
                command,
                shell=True,
                cwd=str(base),
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
                timeout=120,
            )
            output = result.stdout or ""
            if result.stderr:
                output += "\n" + result.stderr
            return _truncate(f"退出码：{result.returncode}\n{output.strip() or '（无输出）'}")
        except subprocess.TimeoutExpired:
            return "命令执行超时（120 秒）"
        except Exception as exc:
            return f"命令执行失败：{exc}"

    return [write_file, read_file, list_files, run_command]

