# app/main.py

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes_chat import router as chat_router
from app.api.routes_files import router as rag_router  # ✅ corrected import

from app.core.logging import configure_logging
from app.config import settings


configure_logging()

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ✅ Chat routes
app.include_router(chat_router)

# ✅ RAG upload routes
app.include_router(rag_router)


@app.get("/health")
async def health():
    return {"status": "ok"}