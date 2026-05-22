class ContextBuilder:

    def build(self, user_input: str, execution: dict) -> str:

        if execution.get("tool_used") and execution.get("tool_output"):

            results = execution["tool_output"].get("results", [])

            formatted_sources = "\n".join(
                f"- {r['title']} ({r['url']})\n  {r['snippet']}"
                for r in results
            )

            return f"""
You are VELORA.

The following external sources were retrieved:

{formatted_sources}

User Question:
{user_input}

Instructions:
- Use ONLY the information from the sources above.
- Cite information naturally.
- If insufficient data, say so clearly.
"""

        return user_input