import json


class Planner:
    """
    LLM-driven tool decision planner.
    """

    def __init__(self, llm_client, tool_registry):
        self.llm = llm_client
        self.tool_registry = tool_registry

    def plan(self, user_input: str) -> dict:

        tools_description = self.tool_registry.list_tools()

        planning_prompt = f"""
You are an AI agent planner.

Available tools:
{json.dumps(tools_description, indent=2)}

User query:
"{user_input}"

Respond ONLY in JSON format:

{{
  "use_tool": true or false,
  "tool_name": "tool_name_or_null",
  "reason": "short explanation",
  "confidence": 0.0 to 1.0
}}

If real-time or external data is needed, set use_tool = true.
Otherwise false.
"""

        response = self.llm.generate(
            prompt=planning_prompt,
            max_tokens=300,
            temperature=0.2,
        )

        try:
            plan = json.loads(response.strip())
            return plan
        except Exception:
            return {
                "use_tool": False,
                "tool_name": None,
                "reason": "Planner failed JSON parsing",
                "confidence": 0.0
            }