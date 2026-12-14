from backend.plugins.base import LLMPlugin


class EchoPlugin(LLMPlugin):
    """Fake LLM for testing the full voice loop without an API key."""

    name = "echo"

    def generate(self, system_prompt, history, user_message):
        turn_number = len(history) // 2 + 1
        return f"Turn {turn_number}. You said: {user_message}"
