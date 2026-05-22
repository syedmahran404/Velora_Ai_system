# backend/app/services/memory_service.py

from typing import Dict, List
from threading import Lock
import tiktoken
from app.config import settings
from app.llm.client import OllamaClient


class MemoryService:
    """
    Enterprise Memory Service
    - Token-aware context control
    - Automatic summarization
    - Sliding window + compression
    - Session isolated
    """

    def __init__(self):
        self._sessions: Dict[str, List[dict]] = {}
        self._summaries: Dict[str, str] = {}
        self._lock = Lock()

        self._tokenizer = tiktoken.get_encoding("cl100k_base")
        self._llm = OllamaClient()

        # Context budgeting
        self.total_limit = settings.MAX_CONTEXT_TOKENS
        self.reserved_for_response = 1000
        self.reserved_for_system = 200

    # -----------------------------
    # Public Interface
    # -----------------------------

    def get_history(self, session_id: str) -> List[dict]:
        with self._lock:
            return list(self._sessions.get(session_id, []))

    def get_summary(self, session_id: str) -> str:
        return self._summaries.get(session_id, "")

    async def update(self, session_id: str, user_msg: str, assistant_msg: str):
        with self._lock:
            if session_id not in self._sessions:
                self._sessions[session_id] = []

            self._sessions[session_id].append(
                {"role": "user", "content": user_msg}
            )
            self._sessions[session_id].append(
                {"role": "assistant", "content": assistant_msg}
            )

        await self._enforce_token_budget(session_id)

    # -----------------------------
    # Token Logic
    # -----------------------------

    def _count_tokens(self, text: str) -> int:
        return len(self._tokenizer.encode(text))

    def _calculate_session_tokens(self, session_id: str) -> int:
        messages = self._sessions.get(session_id, [])
        summary = self._summaries.get(session_id, "")

        total = 0
        for msg in messages:
            total += self._count_tokens(msg["content"])

        if summary:
            total += self._count_tokens(summary)

        return total

    async def _enforce_token_budget(self, session_id: str):
        current_tokens = self._calculate_session_tokens(session_id)

        memory_budget = (
            self.total_limit
            - self.reserved_for_response
            - self.reserved_for_system
        )

        if current_tokens <= memory_budget:
            return

        await self._summarize_old_messages(session_id)

    # -----------------------------
    # Summarization
    # -----------------------------

    async def _summarize_old_messages(self, session_id: str):

        with self._lock:
            messages = self._sessions.get(session_id, [])

            if len(messages) < 4:
                return

            # Preserve last 4 messages
            recent = messages[-4:]
            older = messages[:-4]

        conversation_text = ""
        for msg in older:
            conversation_text += f"{msg['role'].upper()}: {msg['content']}\n"

        prompt = f"""
Summarize the following conversation into a concise memory block.
Preserve important technical facts and decisions.

Conversation:
{conversation_text}
"""

        summary = await self._llm.generate(
            prompt=prompt,
            max_tokens=400,
            temperature=0.3,
        )

        with self._lock:
            self._summaries[session_id] = summary
            self._sessions[session_id] = recent