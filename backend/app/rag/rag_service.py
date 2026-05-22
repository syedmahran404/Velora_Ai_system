# backend/app/rag/rag_service.py

import os
import logging
from llama_index.core import (
    VectorStoreIndex,
    SimpleDirectoryReader,
    StorageContext,
    load_index_from_storage,
)
from llama_index.embeddings.huggingface import HuggingFaceEmbedding


logger = logging.getLogger(__name__)


class RAGService:
    """
    Stable RAG using LlamaIndex
    - No custom pipeline
    - Persistent index
    - Safe retrieval
    """

    def __init__(self):
        self.index = None
        self.query_engine = None
        self.persist_dir = "backend/storage/rag_index"

        self.embed_model = HuggingFaceEmbedding(
            model_name="sentence-transformers/all-MiniLM-L6-v2"
        )
        from llama_index.core import Settings
        Settings.embed_model = self.embed_model
        Settings.llm = None  # 🔥 disable OpenAI completely

        self._initialize()

    # ------------------------------------------------
    # INITIALIZATION
    # ------------------------------------------------
    def _initialize(self):
        if os.path.exists(self.persist_dir):
            try:
                storage_context = StorageContext.from_defaults(
                    persist_dir=self.persist_dir
                )
                self.index = load_index_from_storage(storage_context)
                self.query_engine = self.index.as_query_engine(
                    similarity_top_k=3
                )
                logger.info("RAG index loaded from storage")
                return
            except Exception as e:
                logger.warning("Failed loading index, rebuilding: %s", e)

        # create empty index
        self.index = None
        self.query_engine = None

    # ------------------------------------------------
    # INGESTION
    # ------------------------------------------------
    
    def ingest_pdf(self, path: str):
        try:
            from llama_index.core import SimpleDirectoryReader

            documents = SimpleDirectoryReader(
                input_files=[path]
            ).load_data()

            if self.index is None:
                # first time create index
                self.index = VectorStoreIndex.from_documents(
                    documents,
                    embed_model=self.embed_model,
                )
            else:
                # append new documents
                for doc in documents:
                    self.index.insert(doc)

            self.index.storage_context.persist(
                persist_dir=self.persist_dir
            )

            self.query_engine = self.index.as_query_engine()

            logger.info("Document ingested successfully: %s", path)

        except Exception as e:
            logger.exception("RAG ingestion failed: %s", e)
    # ------------------------------------------------
    # RETRIEVAL
    # ------------------------------------------------
    def retrieve_context(self, question: str) -> str:
        if not self.query_engine:
            return ""

        try:
            response = self.query_engine.query(question)

            if not response:
                return ""

            # safe string output
            text = str(response)

            return text.strip()

        except Exception as e:
            logger.exception("RAG retrieval failed: %s", e)
            return ""