# backend/app/rag/document_loader.py

import fitz


class DocumentLoader:

    def load_pdf(self, path: str) -> str:
        doc = fitz.open(path)
        text = ""

        for page in doc:
            text += page.get_text()

        return text