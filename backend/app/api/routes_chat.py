# backend/app/api/routes_chat.py

from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from app.schemas.chat import ChatRequest
from app.services.chat_service import ChatService

router = APIRouter(prefix="/api/chat", tags=["Chat"])

service = ChatService()


@router.post("/stream")
async def stream_chat(request: ChatRequest):

    generator = service.stream(
        message=request.message,
        session_id=request.session_id,
        mode=request.mode,
        memory_active=request.memory_active,
    )

    return StreamingResponse(
        generator,
        media_type="text/event-stream",
    )