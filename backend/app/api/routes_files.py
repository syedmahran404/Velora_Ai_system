# backend/app/api/routes_files.py
import os
from fastapi import APIRouter, UploadFile, File

router = APIRouter(prefix="/api/rag", tags=["RAG"])

from app.rag.rag_instance import rag_service

UPLOAD_DIR = "backend/storage/uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    try:
        file_path = os.path.join(UPLOAD_DIR, file.filename)

        # save file permanently
        with open(file_path, "wb") as f:
            f.write(await file.read())

        # ingest into RAG
        rag_service.ingest_pdf(file_path)

        return {
            "status": "success",
            "filename": file.filename,
        }

    except Exception as e:
        return {
            "status": "error",
            "message": str(e),
        }