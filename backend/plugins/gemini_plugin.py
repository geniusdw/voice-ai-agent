import requests

from backend import config
from backend.plugins.base import LLMPlugin, RateLimitError


class GeminiPlugin(LLMPlugin):
    name = "gemini"

    def generate(self, system_prompt, history, user_message):
        if not config.GEMINI_API_KEY:
            raise RuntimeError("GEMINI_API_KEY is not set")

        # Gemini calls the assistant role "model"
        contents = []
        for turn in history:
            role = "model" if turn["role"] == "assistant" else "user"
            contents.append({"role": role, "parts": [{"text": turn["text"]}]})
        contents.append({"role": "user", "parts": [{"text": user_message}]})

        body = {
            "systemInstruction": {"parts": [{"text": system_prompt}]},
            "contents": contents,
        }

        # Try the main model first; if its free-tier limit is used up, try the next one
        models = [config.GEMINI_MODEL] + config.GEMINI_FALLBACK_MODELS
        for model in models:
            try:
                return self._call_model(model, body)
            except RateLimitError:
                print(f"[gemini] {model} hit its rate limit, trying the next model", flush=True)

        raise RateLimitError("All Gemini models hit their rate limits")

    def _call_model(self, model, body):
        url = config.GEMINI_URL.format(model=model)
        headers = {"x-goog-api-key": config.GEMINI_API_KEY}
        response = requests.post(url, json=body, headers=headers, timeout=config.REQUEST_TIMEOUT_SECONDS)

        if response.status_code == 429:
            raise RateLimitError(response.text[:300])
        if response.status_code != 200:
            raise RuntimeError(f"Gemini error {response.status_code} ({model}): {response.text[:300]}")

        data = response.json()
        candidates = data.get("candidates", [])
        if not candidates:
            raise RuntimeError("Gemini returned no answer")

        parts = candidates[0].get("content", {}).get("parts", [])
        texts = [part.get("text", "") for part in parts]
        return "".join(texts).strip()
