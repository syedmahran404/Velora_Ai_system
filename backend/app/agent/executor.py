# app/agent/executor.py

import re


class Executor:

    def __init__(self, registry):
        self.registry = registry

    async def execute(self, message: str):

        # simple detection logic
        if re.match(r"^[0-9+\-*/(). ]+$", message):
            tool = self.registry.get("calculator")
            if tool:
                result = await tool.run(message)
                return {
                    "tool_used": True,
                    "tool_output": result,
                }

        return {
            "tool_used": False,
            "tool_output": None,
        }