# app/schemas/chat.py

from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=10000)
    mode: str = "developer"
    session_id: str = "default"
    memory_active: bool = True


class ChatResponse(BaseModel):
    response: str