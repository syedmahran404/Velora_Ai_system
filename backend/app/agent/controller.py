# app/agent/controller.py

from app.agent.tool_registry import ToolRegistry
from app.agent.executor import Executor
from app.tools.calculator import CalculatorTool


class AgentController:

    def __init__(self):
        self.registry = ToolRegistry()
        self.registry.register(CalculatorTool())
        self.executor = Executor(self.registry)

    async def run(self, message: str) -> dict:
        return await self.executor.execute(message)