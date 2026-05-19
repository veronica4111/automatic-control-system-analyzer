from __future__ import annotations

from flask import Blueprint, jsonify, request

from algorithms.mason import MasonAnalyzer
from graph.graph_store import graph_store
from models.graph_models import SignalFlowGraph

graph_blueprint = Blueprint("graph", __name__)


@graph_blueprint.get("/graph")
def get_graph():
    return jsonify(graph_store.state())


@graph_blueprint.get("/graph/templates")
def get_templates():
    return jsonify({"templates": graph_store.templates()})


@graph_blueprint.post("/graph/templates/<template_id>")
def load_template(template_id: str):
    try:
        return jsonify(graph_store.load_template(template_id))
    except ValueError as error:
        return jsonify({"error": str(error)}), 404


@graph_blueprint.post("/graph")
def replace_graph():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Request body must be a JSON graph object."}), 400

    try:
        graph = SignalFlowGraph.from_dict(payload.get("graph", payload))
        return jsonify(graph_store.replace(graph))
    except ValueError as error:
        return jsonify({"error": str(error)}), 400


@graph_blueprint.post("/graph/clear")
def clear_graph():
    return jsonify(graph_store.clear())


@graph_blueprint.post("/graph/node")
def create_node():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Request body must be a JSON object."}), 400

    try:
        return jsonify(graph_store.add_node(payload)), 201
    except ValueError as error:
        return jsonify({"error": str(error)}), 400


@graph_blueprint.patch("/graph/node/<node_id>")
def update_node(node_id: str):
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Request body must be a JSON object."}), 400

    try:
        return jsonify(graph_store.update_node(node_id, payload))
    except ValueError as error:
        return jsonify({"error": str(error)}), 400


@graph_blueprint.post("/graph/edge")
def create_edge():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Request body must be a JSON object."}), 400

    try:
        return jsonify(graph_store.add_edge(payload)), 201
    except ValueError as error:
        return jsonify({"error": str(error)}), 400


@graph_blueprint.patch("/graph/edge/<edge_id>")
def update_edge(edge_id: str):
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Request body must be a JSON object."}), 400

    try:
        return jsonify(graph_store.update_edge(edge_id, payload))
    except ValueError as error:
        return jsonify({"error": str(error)}), 400


@graph_blueprint.post("/graph/delete")
def delete_elements():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict) or not isinstance(payload.get("ids"), list):
        return jsonify({"error": "Request body must include an ids array."}), 400

    return jsonify(graph_store.delete([str(item) for item in payload["ids"]]))


@graph_blueprint.post("/graph/auto-arrange")
def auto_arrange():
    return jsonify(graph_store.auto_arrange())


@graph_blueprint.post("/graph/analyze")
def analyze_graph():
    payload = request.get_json(silent=True)

    try:
        if isinstance(payload, dict) and payload:
            graph = SignalFlowGraph.from_dict(payload.get("graph", payload))
        else:
            graph = SignalFlowGraph.from_dict(graph_store.state()["graph"])
        result = MasonAnalyzer(graph).analyze()
        return jsonify(result)
    except ValueError as error:
        return jsonify({"error": str(error)}), 400
    except Exception:
        return jsonify({"error": "Unexpected analysis error."}), 500
