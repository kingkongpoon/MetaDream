from fastapi import APIRouter, Query
from fastapi.responses import StreamingResponse

from app.chat import service
from app.chat.schemas import ChatRequest, ChatResponse

router = APIRouter(prefix="/api", tags=["chat"])

STREAM_HEADERS = {"Cache-Control": "no-store", "X-Accel-Buffering": "no"}


@router.post("/chat/stream")
async def chat_stream(payload: ChatRequest) -> StreamingResponse:
    """启动后台生成任务，并以 NDJSON 流式返回输出；断线不影响任务继续执行。"""
    return StreamingResponse(
        await service.stream_message(payload),
        media_type="application/x-ndjson",
        headers=STREAM_HEADERS,
    )


@router.get("/chat/stream/{project_id}")
async def resume_chat_stream(
    project_id: str, after: int = Query(default=0, ge=0)
) -> StreamingResponse:
    """刷新或断线后重新订阅生成任务；after 为已收到的事件 ID。"""
    return StreamingResponse(
        service.resume_stream(project_id, after),
        media_type="application/x-ndjson",
        headers=STREAM_HEADERS,
    )


@router.post("/chat", response_model=ChatResponse)
def chat(payload: ChatRequest) -> ChatResponse:
    """发送一条消息；不传 project_id 时自动创建新项目，实现多轮对话。"""
    return service.send_message(payload)
