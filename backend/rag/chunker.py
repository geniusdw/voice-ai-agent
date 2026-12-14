def split_into_chunks(text, chunk_words, overlap_words):
    """
    Sliding window over the words of the text.
    Example with chunk_words=5, overlap_words=2:
      words:  a b c d e f g h
      chunks: [a b c d e], [d e f g h]
    """
    words = text.split()
    chunks = []
    step = chunk_words - overlap_words
    start = 0

    while start < len(words):
        chunk = words[start:start + chunk_words]
        chunks.append(" ".join(chunk))
        if start + chunk_words >= len(words):
            break
        start += step

    return chunks
