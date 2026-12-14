import os
import sys

# Let "import backend" work both locally and on Vercel
ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT_DIR)

from flask import Flask

from backend import config
from backend.routes import ALL_BLUEPRINTS

# Locally Flask also serves the frontend from /public; on Vercel, /public is served as static files
app = Flask(__name__, static_folder=os.path.join(ROOT_DIR, "public"), static_url_path="")

for blueprint in ALL_BLUEPRINTS:
    app.register_blueprint(blueprint)


@app.route("/")
def home():
    return app.send_static_file("index.html")


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=config.PORT, debug=True)
