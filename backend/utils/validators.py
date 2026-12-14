from backend import config
from backend.modes import DEFAULT_MODE, MODES

VALID_ROLES = ("user", "assistant")


def validate_chat_request(data):
    """Returns (message, history, mode_name, error). error is None when the request is valid."""
    if not isinstance(data, dict):
        return None, None, None, "Body must be a JSON object"

    mode_name = data.get("mode", DEFAULT_MODE)
    if mode_name not in MODES:
        return None, None, None, f"'mode' must be one of: {', '.join(MODES)}"

    # Documentation mode sends whole documents, so it is allowed a bigger limit
    max_length = MODES[mode_name].get("max_input", config.MAX_MESSAGE_LENGTH)

    message = data.get("message")
    if not isinstance(message, str) or not message.strip():
        return None, None, None, "'message' must be a non-empty string"
    if len(message) > max_length:
        return None, None, None, f"'message' is longer than {max_length} characters"

    history = data.get("history", [])
    if not isinstance(history, list):
        return None, None, None, "'history' must be a list"

    for turn in history:
        if not isinstance(turn, dict):
            return None, None, None, "Each history item must be an object"
        if turn.get("role") not in VALID_ROLES:
            return None, None, None, "History role must be 'user' or 'assistant'"
        if not isinstance(turn.get("text"), str):
            return None, None, None, "History text must be a string"

    return message.strip(), history, mode_name, None
