# Vercel entry point for /api/health. The route itself lives in backend/routes/health.py.
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.app import app  # noqa: E402, F401  (Vercel looks for a variable named "app")
