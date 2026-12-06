from collections.abc import AsyncIterator, Iterable
from functools import lru_cache

from langchain.agents import create_agent
from langchain_core.messages import AIMessage, BaseMessage, HumanMessage

from app.agent_delegation import build_delegation_tools
from app.agent_runtime import AgentNotConfiguredError, build_chat_model, extract_text
from app.agent_tools import build_tools
from app.config import Settings, get_settings
from app.prompts import main_system_prompt


@lru_cache(maxsize=32)
def get_agent(project_id: str):
    """按项目构建主 agent，工具绑定到该项目的工作目录。"""
    settings: Settings = get_settings()
    config = settings.llm
    print(
        f"[agent] role=llm model={config.model} base_url={config.base_url} "
        f"temperature={config.temperature} timeout={config.timeout} "
        f"max_retries={config.max_retries} enable_thinking={config.enable_thinking}",
        flush=True,
    )
    if not config.api_key:
        raise AgentNotConfiguredError(
            "OPENAI_API_KEY is not set. Copy backend/.env.example to backend/.env and fill it in."
        )

    return create_agent(
        build_chat_model(config),
        tools=build_tools(project_id) + build_delegation_tools(project_id),
        middleware=[main_system_prompt],
    )


def build_messages(history: Iterable[tuple[str, str]]) -> list[BaseMessage]:
    """把数据库中的 role/content 记录转换为 LangChain 消息。"""
    messages: list[BaseMessage] = []
    for role, content in history:
        if role == "user":
            messages.append(HumanMessage(content=content))
        else:
            messages.append(AIMessage(content=content))
    return messages


async def stream_agent(
    history: Iterable[tuple[str, str]], project_id: str
) -> AsyncIterator[tuple[str, str]]:
    """流式返回模型的思考过程与正式回复文本。"""
    agent = get_agent(project_id)
    print(f"[model-call] role=llm model={get_settings().llm.model}", flush=True)
    async for event in agent.astream_events(
        {"messages": build_messages(history)}, version="v2"
    ):
        if event.get("event") != "on_chat_model_stream":
            continue
        chunk = event.get("data", {}).get("chunk")
        if chunk is None:
            continue

        reasoning = chunk.additional_kwargs.get("reasoning_content")
        if reasoning:
            text = extract_text(reasoning)
            if text:
                yield "reasoning", text

        text = extract_text(chunk.content)
        if text:
            yield "content", text


def run_agent(history: Iterable[tuple[str, str]], project_id: str) -> str:
    """携带完整历史运行一次 agent，返回 assistant 回复文本。"""
    agent = get_agent(project_id)
    print(f"[model-call] role=llm model={get_settings().llm.model}", flush=True)
    result = agent.invoke({"messages": build_messages(history)})
    reply = extract_text(result["messages"][-1].content).strip()
    if not reply:
        raise ValueError("模型返回了空回复")
    return reply
