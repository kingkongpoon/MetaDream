import base64
import mimetypes
from functools import lru_cache
from typing import Any

from langchain_core.messages import HumanMessage, SystemMessage
from langchain_openai import ChatOpenAI

from app.config import ModelConfig, get_settings
from app.prompts import MULTIMODAL_PROMPT, VISION_PROMPT
from app.workspace import resolve_in_workspace


class AgentNotConfiguredError(RuntimeError):
    """缺少模型配置时抛出。"""


ROLE_LABELS = {"vision": "视觉模型", "multimodal": "多模态模型"}


def build_chat_model(config: ModelConfig) -> ChatOpenAI:
    """按独立配置构建 OpenAI 兼容的聊天模型。"""
    return ChatOpenAI(
        model=config.model,
        api_key=config.api_key,
        base_url=config.base_url,
        temperature=config.temperature,
        timeout=config.timeout,
        max_retries=config.max_retries,
        extra_body={"enable_thinking": config.enable_thinking},
    )


def _role_config(role: str) -> tuple[ModelConfig | None, str]:
    settings = get_settings()
    if role == "vision":
        return settings.vision, VISION_PROMPT
    if role == "multimodal":
        return settings.multimodal, MULTIMODAL_PROMPT
    raise ValueError(f"未知的 agent 角色：{role}")


@lru_cache(maxsize=2)
def _get_role_model(role: str) -> tuple[ChatOpenAI, str]:
    """按角色构建独立的图文对话模型，不启动可循环调用工具的子 Agent。"""
    config, system_prompt = _role_config(role)
    label = ROLE_LABELS[role]
    if config is None:
        raise AgentNotConfiguredError(
            f"{label}未配置，请在 backend/.env 中填写 OPENAI_{role.upper()}_MODEL。"
        )
    if not config.api_key:
        raise AgentNotConfiguredError(
            f"{label}的 OPENAI_{role.upper()}_API_KEY 未配置，"
            f"请在 backend/.env 或同名系统环境变量中设置。"
        )

    print(
        f"[agent] role={role} model={config.model} base_url={config.base_url}",
        flush=True,
    )
    return build_chat_model(config), system_prompt


def extract_text(content: Any) -> str:
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        parts: list[str] = []
        for block in content:
            if isinstance(block, str):
                parts.append(block)
            elif isinstance(block, dict) and isinstance(block.get("text"), str):
                parts.append(block["text"])
        return "".join(parts)
    return str(content)


def run_role_agent(
    role: str, task: str, project_id: str, images: list[str] | None = None
) -> str:
    """携带任务描述（可附带图片）运行子 agent，返回文本结果。"""
    if images:
        content: list[dict[str, Any]] = [{"type": "text", "text": task}]
        for path in images:
            target = resolve_in_workspace(project_id, path, create=False)
            if not target.is_file():
                raise ValueError(f"图片不存在：{path}")
            mime = mimetypes.guess_type(target.name)[0] or "image/png"
            encoded = base64.b64encode(target.read_bytes()).decode("ascii")
            content.append(
                {
                    "type": "image_url",
                    "image_url": {"url": f"data:{mime};base64,{encoded}"},
                }
            )
        message = HumanMessage(content=content)
    else:
        message = HumanMessage(content=task)

    model, system_prompt = _get_role_model(role)
    print(f"[model-call] role={role} model={model.model_name}", flush=True)
    response = model.invoke([SystemMessage(content=system_prompt), message])
    reply = extract_text(response.content).strip()
    return reply or "（模型返回了空回复）"
