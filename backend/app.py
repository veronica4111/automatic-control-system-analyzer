from __future__ import annotations

import os

from dotenv import load_dotenv
from flask import Flask, jsonify
from flask_cors import CORS

from routes.graph_routes import graph_blueprint


def create_app() -> Flask:
    load_dotenv()
    app = Flask(__name__)
    CORS(app)

    app.register_blueprint(graph_blueprint)

    @app.get("/health")
    def health():
        return jsonify({"ok": True, "service": "automatic-control-system-analyzer-python"})

    return app


app = create_app()


if __name__ == "__main__":
    port = int(os.getenv("PORT", "5000"))
    app.run(host="0.0.0.0", port=port, debug=os.getenv("FLASK_DEBUG") == "1")

