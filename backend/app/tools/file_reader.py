from .base_tool import BaseTool


class FileReader(BaseTool):
    """Reads content from files (placeholder)."""

    name = "file_reader"

    def run(self, path: str) -> str:
        return f"Requested file: {path}"
