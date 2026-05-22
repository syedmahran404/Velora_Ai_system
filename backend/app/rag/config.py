# backend/app/rag/config.py

class RAGConfig:
    EMBEDDING_MODEL = "all-MiniLM-L6-v2"
    VECTOR_DIMENSION = 384
    TOP_K = 5
    SIMILARITY_THRESHOLD = 0.4

    CHUNK_SIZE = 800
    CHUNK_OVERLAP = 150

    VECTOR_INDEX_PATH = "rag_index.faiss"
    METADATA_DB_PATH = "rag_metadata.db"