from .base_tool import BaseTool


class CodeExecutor(BaseTool):
    """Executes code snippets (placeholder)."""

    name = "code_executor"

    def run(self, code: str) -> str:
        return f"Executed code: {code}"
