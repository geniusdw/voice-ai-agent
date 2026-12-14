import os

from dotenv import load_dotenv

load_dotenv()

# Which LLM plugin to use: "gemini" (real) or "echo" (offline testing, no API key needed)
LLM_PROVIDER = os.getenv("LLM_PROVIDER", "gemini")

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-flash-lite-latest")
# Each model has its own free daily limit; when one is used up, the next one is tried
GEMINI_FALLBACK_MODELS = [
    name.strip()
    for name in os.getenv("GEMINI_FALLBACK_MODELS", "gemini-3.1-flash-lite,gemini-flash-latest").split(",")
    if name.strip()
]
GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"

# Each mode (backend/modes/) has its own personality prompt.
# Modes whose replies are read aloud also get these voice rules added to the end.
VOICE_RULES = (
    "Your answers are read out loud, so sound conversational, keep them short "
    "(2-4 sentences unless your role says otherwise), and never use markdown, "
    "bullet points, code blocks or emojis."
)

# ---- RAG (answers from your own documents) ----
ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC_DIR = os.path.join(ROOT_DIR, "public")
KNOWLEDGE_DIR = os.path.join(ROOT_DIR, "knowledge")
INDEX_PATH = os.path.join(ROOT_DIR, "data", "index.json")

RAG_ENABLED = os.getenv("RAG_ENABLED", "true").lower() == "true"
EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "gemini-embedding-2")
EMBEDDING_DIMENSIONS = 768
EMBED_URL = "https://generativelanguage.googleapis.com/v1beta/models/{model}:embedContent"
BATCH_EMBED_URL = "https://generativelanguage.googleapis.com/v1beta/models/{model}:batchEmbedContents"

CHUNK_WORDS = 120  # words per chunk
CHUNK_OVERLAP_WORDS = 30  # words shared by neighbouring chunks, so no idea is cut in half
TOP_K = 3  # how many chunks to give the LLM
MIN_SCORE = float(os.getenv("RAG_MIN_SCORE", "0.62"))  # ignore chunks less similar than this

RAG_PROMPT = (
    "Below are notes from the user's knowledge base. If they help answer the question, "
    "use them. If they don't contain the answer, answer from general knowledge "
    "and don't mention the notes.\n\nNotes:\n{context}"
)

MAX_MESSAGE_LENGTH = 2000
MAX_HISTORY_TURNS = 10
REQUEST_TIMEOUT_SECONDS = 30

PORT = int(os.getenv("PORT", "5000"))
