# MAIN FILE: run this to start the app locally (python api/index.py).
#
# On Vercel, every file in api/ becomes its own URL: api/chat.py answers /api/chat and
# api/health.py answers /api/health. They all share the same Flask app from backend/app.py.
import os
import sys

# Let "import backend" work both locally and on Vercel
ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT_DIR)

from backend import config  # noqa: E402
from backend.app import app  # noqa: E402, F401  (Vercel looks for a variable named "app")

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=config.PORT, debug=True)
