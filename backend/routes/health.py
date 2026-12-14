from flask import Blueprint, jsonify

from backend import config
from backend.rag.retriever import chunk_count

health_bp = Blueprint("health", __name__)


@health_bp.route("/api/health", methods=["GET"])
def health():
    model = config.GEMINI_MODEL if config.LLM_PROVIDER == "gemini" else config.LLM_PROVIDER
    return jsonify({
        "status": "ok",
        "provider": config.LLM_PROVIDER,
        "model": model,
        "rag_enabled": config.RAG_ENABLED,
        "knowledge_chunks": chunk_count(),
    })
