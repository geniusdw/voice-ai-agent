from flask import Blueprint, jsonify, request

from backend.plugins.base import RateLimitError
from backend.services.llm_service import ask_llm
from backend.utils.validators import validate_chat_request

chat_bp = Blueprint("chat", __name__)


@chat_bp.route("/api/chat", methods=["POST"])
def chat():
    data = request.get_json(silent=True)
    message, history, mode_name, error = validate_chat_request(data)
    if error:
        return jsonify({"error": error}), 400

    try:
        reply, sources = ask_llm(message, history, mode_name)
    except RateLimitError as exc:
        print(f"[chat] rate limited: {exc}", flush=True)
        return jsonify({"error": "Gemini's free tier allows only a few questions per minute. Wait a minute and try again."}), 429
    except Exception as exc:
        print(f"[chat] LLM call failed: {exc}", flush=True)
        return jsonify({"error": "The AI service failed. Please try again."}), 502

    return jsonify({"reply": reply, "sources": sources})
