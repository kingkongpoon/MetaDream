import os
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

from dotenv import load_dotenv

# 系统环境变量优先：同名环境变量已存在时，.env 中的值（包括留空）不会覆盖它
load_dotenv(override=False)

BASE_DIR = Path(__file__).resolve().parent.parent


def _require_env(name: str) -> str:
    value = os.getenv(name)
    if not value:
        raise RuntimeError(
            f"{name} is not set. Copy backend/.env.example to backend/.env and fill it in."
        )
    return value


def _env_float(name: str, default: float) -> float:
    return float(os.getenv(name) or default)


def _env_int(name: str, default: int) -> int:
    return int(os.getenv(name) or default)


def _env_bool(name: str, default: bool) -> bool:
    value = os.getenv(name)
    if not value:
        return default
    return value.strip().lower() in {"1", "true", "yes", "on"}


def _cors_origins() -> list[str]:
    """CORS 允许的来源；CORS_ORIGINS 留空或未设置时允许所有来源（不校验域名）。"""
    raw = os.getenv("CORS_ORIGINS")
    if not raw:
        return ["*"]
    return [origin.strip() for origin in raw.split(",") if origin.strip()]


def _env_path(name: str) -> Path:
    path = Path(_require_env(name))
    if not path.is_absolute():
        path = BASE_DIR / path
    return path


@dataclass(frozen=True)
class ModelConfig:
    """单个模型的独立接口与生成配置。"""

    api_key: str | None
    base_url: str
    model: str
    temperature: float
    timeout: float
    max_retries: int
    enable_thinking: bool


@dataclass(frozen=True)
class Settings:
    llm: ModelConfig
    vision: ModelConfig | None
    multimodal: ModelConfig | None
    sqlite_path: Path
    workspace_dir: Path
    cors_origins: list[str]


def _main_model() -> ModelConfig:
    """主大语言模型为必填配置。"""
    return ModelConfig(
        api_key=os.getenv("OPENAI_API_KEY"),
        base_url=_require_env("OPENAI_BASE_URL"),
        model=_require_env("OPENAI_MODEL"),
        temperature=float(_require_env("OPENAI_TEMPERATURE")),
        timeout=float(_require_env("OPENAI_TIMEOUT")),
        max_retries=int(_require_env("OPENAI_MAX_RETRIES")),
        enable_thinking=_require_env("OPENAI_ENABLE_THINKING").strip().lower()
        in {"1", "true", "yes", "on"},
    )


def _optional_model(prefix: str) -> ModelConfig | None:
    """读取可选子 agent 配置；只要 MODEL 未填写即视为未启用。"""
    model = os.getenv(f"{prefix}_MODEL")
    if not model:
        return None
    return ModelConfig(
        api_key=os.getenv(f"{prefix}_API_KEY"),
        base_url=_require_env(f"{prefix}_BASE_URL"),
        model=model,
        temperature=_env_float(f"{prefix}_TEMPERATURE", 0.7),
        timeout=_env_float(f"{prefix}_TIMEOUT", 60),
        max_retries=_env_int(f"{prefix}_MAX_RETRIES", 2),
        enable_thinking=_env_bool(f"{prefix}_ENABLE_THINKING", True),
    )


@lru_cache
def get_settings() -> Settings:
    """所有配置统一来自 backend/.env（模板见 .env.example）。"""
    return Settings(
        llm=_main_model(),
        vision=_optional_model("OPENAI_VISION"),
        multimodal=_optional_model("OPENAI_MULTIMODAL"),
        sqlite_path=_env_path("SQLITE_PATH"),
        workspace_dir=_env_path("WORKSPACE_DIR"),
        cors_origins=_cors_origins(),
    )
