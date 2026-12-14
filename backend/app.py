from flask import Flask

from backend import config
from backend.routes import ALL_BLUEPRINTS

# Locally Flask also serves the frontend from /public; on Vercel, /public is served as static files
app = Flask(__name__, static_folder=config.PUBLIC_DIR, static_url_path="")

for blueprint in ALL_BLUEPRINTS:
    app.register_blueprint(blueprint)


@app.route("/")
def home():
    return app.send_static_file("index.html")
