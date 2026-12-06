import base64
import mimetypes
from functools import lru_cache
from typing import Any

from langchain.agents import create_agent
from langchain_core.messages import HumanMessage
from langchain_openai import ChatOpenAI

from app.agent_tools import build_tools
from app.config import ModelConfig, get_settings
from app.prompts import multimodal_system_prompt, vision_system_prompt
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


def _role_config(role: str) -> tuple[ModelConfig | None, Any]:
    settings = get_settings()
    if role == "vision":
        return settings.vision, vision_system_prompt
    if role == "multimodal":
        return settings.multimodal, multimodal_system_prompt
    raise ValueError(f"未知的 agent 角色：{role}")


@lru_cache(maxsize=64)
def get_role_agent(role: str, project_id: str):
    """按角色与项目构建子 agent，工具绑定到该项目的工作目录。"""
    config, middleware = _role_config(role)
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
    return create_agent(
        build_chat_model(config),
        tools=build_tools(project_id),
        middleware=[middleware],
    )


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

    result = get_role_agent(role, project_id).invoke({"messages": [message]})
    reply = extract_text(result["messages"][-1].content).strip()
    return reply or "（模型返回了空回复）"
