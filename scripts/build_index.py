"""
Builds data/index.json from the files in knowledge/.
Run it again whenever you add, change or remove a document:

    python scripts/build_index.py
"""
import json
import os
import sys

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT_DIR)

from backend import config
from backend.rag.chunker import split_into_chunks
from backend.rag.embedder import embed_documents
from backend.rag.loader import load_documents


def main():
    if not config.GEMINI_API_KEY:
        print("GEMINI_API_KEY is not set in .env")
        return

    documents = load_documents(config.KNOWLEDGE_DIR)
    if not documents:
        print(f"No .txt, .md or .pdf files found in {config.KNOWLEDGE_DIR}")
        return

    sources = []
    texts = []
    for name, text in documents:
        chunks = split_into_chunks(text, config.CHUNK_WORDS, config.CHUNK_OVERLAP_WORDS)
        print(f"{name}: {len(chunks)} chunks")
        for chunk in chunks:
            sources.append(name)
            texts.append(chunk)

    print(f"Embedding {len(texts)} chunks with {config.EMBEDDING_MODEL}...")
    vectors = embed_documents(texts)

    index = {
        "model": config.EMBEDDING_MODEL,
        "dimensions": config.EMBEDDING_DIMENSIONS,
        "chunks": [
            # 5 decimals is plenty of precision and keeps the file small
            {"source": source, "text": text, "vector": [round(value, 5) for value in vector]}
            for source, text, vector in zip(sources, texts, vectors)
        ],
    }

    os.makedirs(os.path.dirname(config.INDEX_PATH), exist_ok=True)
    with open(config.INDEX_PATH, "w", encoding="utf-8") as file:
        json.dump(index, file)

    size_kb = os.path.getsize(config.INDEX_PATH) // 1024
    print(f"Saved {len(texts)} chunks to {config.INDEX_PATH} ({size_kb} KB)")


if __name__ == "__main__":
    main()
