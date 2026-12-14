from backend import config
from backend.rag.embedder import embed_query
from backend.rag.vector_store import load_index, search


def retrieve(question):
    """Returns the chunks most related to the question, or [] when RAG is off or nothing matches."""
    if not config.RAG_ENABLED or not load_index():
        return []

    try:
        query_vector = embed_query(question)
    except Exception as exc:
        # The assistant still answers without notes if the embedding call fails
        print(f"[rag] embedding failed: {exc}", flush=True)
        return []

    return search(query_vector, config.TOP_K, config.MIN_SCORE)


def build_context(chunks):
    parts = [f"[{chunk['source']}]\n{chunk['text']}" for chunk in chunks]
    return "\n\n".join(parts)


def chunk_count():
    return len(load_index())
