# app/tools/base_tool.py

from abc import ABC, abstractmethod


class BaseTool(ABC):
    name: str
    description: str

    @abstractmethod
    async def run(self, query: str):
        pass