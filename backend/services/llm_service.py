from backend import config
from backend.modes import get_mode
from backend.plugins import get_plugin
from backend.rag.retriever import build_context, retrieve
from backend.services.memory import trim_history


def build_system_prompt(mode, chunks):
    """Mode personality + voice rules (if spoken) + knowledge notes (if any were found)."""
    system_prompt = mode["prompt"]
    if mode["spoken"]:
        system_prompt += "\n\n" + config.VOICE_RULES
    if chunks:
        system_prompt += "\n\n" + config.RAG_PROMPT.format(context=build_context(chunks))
    return system_prompt


def ask_llm(user_message, history, mode_name):
    """Returns (reply text, list of source file names that were given to the LLM)."""
    plugin = get_plugin(config.LLM_PROVIDER)
    mode = get_mode(mode_name)

    short_history = trim_history(history) if mode["use_history"] else []
    chunks = retrieve(user_message) if mode["use_rag"] else []
    system_prompt = build_system_prompt(mode, chunks)

    reply = plugin.generate(system_prompt, short_history, user_message)

    # Same file can appear in several chunks: keep each name once, best match first
    sources = []
    for chunk in chunks:
        if chunk["source"] not in sources:
            sources.append(chunk["source"])

    return reply, sources
