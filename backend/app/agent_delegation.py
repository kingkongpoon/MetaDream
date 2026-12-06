from langchain_core.tools import tool

from app.agent_runtime import AgentNotConfiguredError, run_role_agent


def _delegate(
    role: str,
    label: str,
    task: str,
    project_id: str,
    images: list[str] | None,
) -> str:
    try:
        return run_role_agent(role, task, project_id, images)
    except AgentNotConfiguredError as exc:
        return f"{label}不可用：{exc}"
    except Exception as exc:
        return f"{label}调用失败：{exc}"


def build_delegation_tools(project_id: str) -> list:
    """把独立的视觉/多模态 agent 封装成主 agent 可调用的工具。"""

    @tool
    def ask_vision_agent(task: str, images: list[str] | None = None) -> str:
        """把视觉相关任务交给视觉模型处理。task 描述要分析的视觉内容与目标；images 为工作区内的图片路径列表（用户上传图片时必传，如 .uploads/xxx.png）。"""
        return _delegate("vision", "视觉模型", task, project_id, images)

    @tool
    def ask_multimodal_agent(task: str, images: list[str] | None = None) -> str:
        """把需要同时理解图像与文本的任务交给多模态模型处理。task 描述任务目标与可用信息；images 为工作区内的图片路径列表。"""
        return _delegate("multimodal", "多模态模型", task, project_id, images)

    return [ask_vision_agent, ask_multimodal_agent]
