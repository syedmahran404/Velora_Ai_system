# backend/app/services/hybrid_router.py

import logging
from app.tools.web_search import WebSearchTool

logger = logging.getLogger("velora.hybrid")


class HybridRouter:

    def __init__(self):
        self.search_tool = WebSearchTool()

    async def handle(self, message: str) -> str:
        try:
            if self._requires_online_data(message):
                results = await self.search_tool.search(message)
                return self._format(results)
            return ""
        except Exception as e:
            logger.error("HybridRouter error: %s", str(e))
            return ""

    def _requires_online_data(self, message: str) -> bool:
        keywords = [
            "today", "latest", "current", "news",
            "price", "weather", "live", "recent"
        ]
        return any(k in message.lower() for k in keywords)

    def _format(self, results: list[dict]) -> str:
        formatted = []
        for r in results:
            formatted.append(
                f"{r['title']}\n{r['snippet']}\nSource: {r['url']}\n"
            )
        return "\n---\n".join(formatted)