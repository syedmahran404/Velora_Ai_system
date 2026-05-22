from .base_tool import BaseTool


class Summarizer(BaseTool):
    """Summarizes text (placeholder)."""

    name = "summarizer"

    def run(self, text: str) -> str:
        return f"Summary for: {text}"
