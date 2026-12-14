class RateLimitError(Exception):
    """The LLM provider says too many requests were sent (free-tier limits)."""


class LLMPlugin:
    """Every LLM plugin must implement generate()."""

    name = "base"

    def generate(self, system_prompt, history, user_message):
        """
        system_prompt: str
        history: list of {"role": "user" | "assistant", "text": str}
        user_message: str
        returns: reply text (str)
        """
        raise NotImplementedError
