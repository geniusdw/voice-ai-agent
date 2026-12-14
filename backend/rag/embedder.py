import math

import requests

from backend import config

BATCH_SIZE = 100  # the most texts Gemini accepts in one batch request


def normalize(vector):
    """Scale the vector to length 1, so cosine similarity becomes a plain dot product."""
    length = math.sqrt(sum(value * value for value in vector))
    if length == 0:
        return vector
    return [value / length for value in vector]


def _post(url, body):
    headers = {"x-goog-api-key": config.GEMINI_API_KEY}
    response = requests.post(url, json=body, headers=headers, timeout=config.REQUEST_TIMEOUT_SECONDS)
    if response.status_code != 200:
        raise RuntimeError(f"Embedding error {response.status_code}: {response.text[:300]}")
    return response.json()


def embed_query(text):
    body = {
        "content": {"parts": [{"text": text}]},
        "taskType": "RETRIEVAL_QUERY",
        "outputDimensionality": config.EMBEDDING_DIMENSIONS,
    }
    data = _post(config.EMBED_URL.format(model=config.EMBEDDING_MODEL), body)
    return normalize(data["embedding"]["values"])


def embed_documents(texts):
    vectors = []
    url = config.BATCH_EMBED_URL.format(model=config.EMBEDDING_MODEL)

    for start in range(0, len(texts), BATCH_SIZE):
        batch = texts[start:start + BATCH_SIZE]
        requests_list = [
            {
                "model": f"models/{config.EMBEDDING_MODEL}",
                "content": {"parts": [{"text": text}]},
                "taskType": "RETRIEVAL_DOCUMENT",
                "outputDimensionality": config.EMBEDDING_DIMENSIONS,
            }
            for text in batch
        ]
        data = _post(url, {"requests": requests_list})
        vectors.extend(normalize(item["values"]) for item in data["embeddings"])

    return vectors
