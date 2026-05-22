# backend/app/services/chat_service.py

import json
import logging
import asyncio
from threading import Lock
from typing import AsyncGenerator

from app.llm.client import OllamaClient
from app.services.memory_service import MemoryService
from app.services.hybrid_router import HybridRouter
from app.services.suggestion_engine import SuggestionEngine
from app.rag.rag_instance import rag_service

logger = logging.getLogger(__name__)


class ChatService:
    """
    Enterprise Chat Service
    - Single execution path
    - Streaming (SSE)
    - Hybrid + RAG injection
    - Deterministic memory update
    - Mode-controlled generation
    """

    def __init__(self):
        self.llm = OllamaClient()
        self.memory = MemoryService()
        self.hybrid = HybridRouter()
        self.sugg_engine = SuggestionEngine()
        self._session_locks: dict[str, asyncio.Lock] = {}
        self._session_locks_guard = Lock()

        self.modes = {
            "student": {
                "instruction": "Explain clearly in simple beginner-friendly language.",
                "temperature": 0.5,
                "max_tokens": 700,
            },
            "developer": {
                "instruction": "Provide structured and precise technical explanation.",
                "temperature": 0.6,
                "max_tokens": 1000,
            },
            "advanced": {
                "instruction": "Provide deep technical reasoning and comprehensive analysis.",
                "temperature": 0.7,
                "max_tokens": 1400,
            },
        }

    # ==========================================================
    # STREAMING ENTRY POINT
    # ==========================================================

    async def stream(
        self,
        *,
        message: str,
        session_id: str,
        mode: str,
        memory_active: bool = True,
    ) -> AsyncGenerator[str, None]:
        session_lock = self._get_session_lock(session_id)

        async with session_lock:
            try:
                normalized_mode = self._normalize_mode(mode)
                config = self.modes[normalized_mode]
                max_tokens, temperature = self._resolve_generation_options(
                    message=message,
                    base_max_tokens=config["max_tokens"],
                    base_temperature=config["temperature"],
                )

                # ------------------------------------------
                # HYBRID CONTEXT (Internet if required)
                # ------------------------------------------
                try:
                    external_context = await self.hybrid.handle(message)
                except Exception as exc:
                    logger.exception("Hybrid context retrieval failed: %s", exc)
                    external_context = ""

                # ------------------------------------------
                # RAG CONTEXT (Local knowledge base)
                # ------------------------------------------
                try:
                    rag_context = rag_service.retrieve_context(message)
                except Exception as exc:
                    logger.exception("RAG context retrieval failed: %s", exc)
                    rag_context = ""

                # Merge contexts safely
                combined_context = external_context

                if rag_context:
                    combined_context += (
                        "\n\nDOCUMENT CONTEXT:\n" + rag_context
                    )

                # ------------------------------------------
                # BUILD PROMPT
                # ------------------------------------------
                prompt = self._build_prompt(
                    message=message,
                    session_id=session_id,
                    instruction=config["instruction"],
                    external_context=combined_context,
                    memory_active=memory_active,
                )

                full_response = ""

                # ------------------------------------------
                # STREAM TOKENS
                # ------------------------------------------
                async for token in self.llm.stream(
                    prompt=prompt,
                    max_tokens=max_tokens,
                    temperature=temperature,
                ):
                    full_response += token

                    yield self._sse_event(
                        "token",
                        {"content": token},
                    )

                # ------------------------------------------
                # UPDATE MEMORY (ONCE)
                # ------------------------------------------
                if memory_active:
                    try:
                        await self.memory.update(session_id, message, full_response)
                    except Exception as exc:
                        logger.exception("Memory update failed for session %s: %s", session_id, exc)

                # ------------------------------------------
                # GENERATE SUGGESTIONS
                # ------------------------------------------
                try:
                    suggestions = await self.sugg_engine.generate(full_response)
                except Exception as exc:
                    logger.exception("Suggestion generation failed: %s", exc)
                    suggestions = []

                yield self._sse_event(
                    "complete",
                    {
                        "full_response": full_response,
                        "suggestions": suggestions,
                    },
                )
            except Exception as exc:
                logger.exception("Stream pipeline failed for session %s: %s", session_id, exc)
                yield self._sse_event(
                    "error",
                    {"message": "Unable to process request right now."},
                )

    # ==========================================================
    # PROMPT BUILDER
    # ==========================================================

    def _build_prompt(
        self,
        *,
        message: str,
        session_id: str,
        instruction: str,
        external_context: str = "",
        memory_active: bool = True,
    ) -> str:

        history_block = ""

        if memory_active:
            summary = self.memory.get_summary(session_id)
            if summary:
                history_block += f"SYSTEM MEMORY SUMMARY:\n{summary}\n\n"

            for msg in self.memory.get_history(session_id):
                history_block += (
                    f"{msg['role'].upper()}: {msg['content']}\n"
                )

        context_block = ""
        if external_context:
            context_block = (
                f"\nEXTERNAL CONTEXT:\n{external_context}\n"
            )

        return (
            f"SYSTEM: {instruction}\n"
            f"{context_block}\n"
            f"{history_block}"
            f"USER: {message}\n"
            f"ASSISTANT:"
        )

    # ==========================================================
    # SSE FORMATTER
    # ==========================================================

    def _sse_event(self, event: str, data: dict) -> str:
        return f"event: {event}\ndata: {json.dumps(data)}\n\n"

    def _get_session_lock(self, session_id: str) -> asyncio.Lock:
        with self._session_locks_guard:
            lock = self._session_locks.get(session_id)
            if lock is None:
                lock = asyncio.Lock()
                self._session_locks[session_id] = lock
            return lock

    def _normalize_mode(self, mode: str) -> str:
        normalized = (mode or "").strip().lower()
        if normalized in self.modes:
            return normalized
        if normalized:
            logger.warning("Invalid mode '%s'; falling back to developer", normalized)
        return "developer"

   

    def _resolve_generation_options(
        self,
        *,
        message: str,
        base_max_tokens: int,
        base_temperature: float,
    ) -> tuple[int, float]:

        # Always allow full response → NO truncation
        return base_max_tokens, base_temperature

    