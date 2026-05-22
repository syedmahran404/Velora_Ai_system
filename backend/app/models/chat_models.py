from pydantic import BaseModel, Field
from typing import Optional


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1)
    chat_id: Optional[str] = None


class ChatResponse(BaseModel):
    response: str
    chat_id: Optional[str] = None
