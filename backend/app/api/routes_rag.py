# backend/app/api/routes_rag.py

import logging
import os
import shutil

from fastapi import APIRouter, BackgroundTasks, File, UploadFile
from app.rag.rag_service import RAGService

router = APIRouter(prefix="/api/rag", tags=["RAG"])
logger = logging.getLogger(__name__)

rag = RAGService()

UPLOAD_DIR = "uploaded_docs"
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/upload")
async def upload_pdf(background_tasks: BackgroundTasks, file: UploadFile = File(...)):

    file_path = os.path.join(UPLOAD_DIR, file.filename)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    background_tasks.add_task(_ingest_pdf_safe, file_path)

    return {"status": "Document indexed successfully"}


def _ingest_pdf_safe(file_path: str) -> None:
    try:
        rag.ingest_pdf(file_path)
    except Exception as exc:
        logger.exception("Background PDF ingestion failed for %s: %s", file_path, exc)