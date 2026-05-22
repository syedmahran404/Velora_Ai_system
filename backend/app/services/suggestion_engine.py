# backend/app/services/suggestion_engine.py

import json
import re
from app.llm.client import OllamaClient


class SuggestionEngine:
    """
    Enterprise Suggestion Generator (HARDENED)

    Guarantees:
    - Always returns exactly 3 suggestions
    - Clean, deduplicated, short suggestions
    - Safe against invalid LLM output
    """

    FALLBACK = [
        "Explain this simply",
        "Give a practical example",
        "Summarize the key points",
    ]

    def __init__(self):
        self.llm = OllamaClient()

    async def generate(self, answer: str) -> list[str]:

        prompt = f"""
You must generate exactly 3 short follow-up suggestions.

STRICT RULES:
- Return ONLY valid JSON
- Format: ["suggestion1", "suggestion2", "suggestion3"]
- Each suggestion must be 3 to 6 words
- No numbering
- No explanation
- No extra text

Answer:
{answer.strip()}
"""

        try:
            response = await self.llm.generate(
                prompt=prompt,
                max_tokens=150,
                temperature=0.5,
            )
        except Exception:
            return self.FALLBACK

        # --------------------------------------------------
        # STEP 1: Try strict JSON parse
        # --------------------------------------------------
        parsed = self._safe_json_parse(response)

        if parsed:
            cleaned = self._clean_suggestions(parsed)
            if len(cleaned) == 3:
                return cleaned

        # --------------------------------------------------
        # STEP 2: Fallback parsing (non-JSON response)
        # --------------------------------------------------
        extracted = self._extract_lines(response)
        cleaned = self._clean_suggestions(extracted)

        if len(cleaned) >= 3:
            return cleaned[:3]

        # --------------------------------------------------
        # FINAL FALLBACK (guaranteed safe)
        # --------------------------------------------------
        return self.FALLBACK

    # ==========================================================
    # HELPERS
    # ==========================================================

    def _safe_json_parse(self, text: str):
        try:
            data = json.loads(text)
            if isinstance(data, list):
                return data
        except Exception:
            pass
        return None

    def _extract_lines(self, text: str):
        lines = text.split("\n")

        cleaned = []
        for line in lines:
            line = line.strip()

            if not line:
                continue

            # remove numbering like "1. ", "- ", etc.
            line = re.sub(r"^[\-\d\.\)\s]+", "", line)

            if line:
                cleaned.append(line)

        return cleaned

    def _clean_suggestions(self, items):
        seen = set()
        result = []

        for item in items:
            if not isinstance(item, str):
                continue

            value = item.strip()
            value = re.sub(r"\s+", " ", value)

            # word count filter (strict)
            words = value.split()
            if len(words) < 3 or len(words) > 6:
                continue

            key = value.lower()
            if key in seen:
                continue

            seen.add(key)
            result.append(value)

            if len(result) == 3:
                break

        return result