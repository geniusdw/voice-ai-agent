import heapq
import json
import os

from backend import config

_chunks = None  # loaded once, then reused for every question


def load_index():
    """Returns the list of chunks: [{"source", "text", "vector"}]. Empty if no index was built."""
    global _chunks
    if _chunks is None:
        if os.path.exists(config.INDEX_PATH):
            with open(config.INDEX_PATH, "r", encoding="utf-8") as file:
                _chunks = json.load(file)["chunks"]
        else:
            _chunks = []
    return _chunks


def dot_product(a, b):
    total = 0.0
    for x, y in zip(a, b):
        total += x * y
    return total


def search(query_vector, top_k, min_score):
    """Score every chunk against the question and keep the top_k best (a heap does this in O(n log k))."""
    scored = []
    for index, chunk in enumerate(load_index()):
        score = dot_product(query_vector, chunk["vector"])  # vectors are normalized, so this is cosine similarity
        if score >= min_score:
            scored.append((score, index))

    best = heapq.nlargest(top_k, scored)
    chunks = load_index()
    return [
        {"source": chunks[index]["source"], "text": chunks[index]["text"], "score": round(score, 3)}
        for score, index in best
    ]
