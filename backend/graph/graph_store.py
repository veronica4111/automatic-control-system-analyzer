from __future__ import annotations

from dataclasses import replace
from threading import Lock
from typing import Any

from algorithms.mason import MasonAnalyzer
from models.graph_models import GraphEdge, GraphNode, SignalFlowGraph


def _initial_graph() -> SignalFlowGraph:
    return SignalFlowGraph.from_dict(_template_payloads()["classic-feedback"])


def _template_payloads() -> dict[str, dict[str, Any]]:
    return {
        "classic-feedback": {
            "name": "Classic feedback loop",
            "inputNodeId": "r",
            "outputNodeId": "c",
            "nodes": [
                {"id": "r", "label": "R(s)", "type": "input", "x": 80, "y": 220},
                {"id": "e", "label": "E(s)", "type": "junction", "x": 250, "y": 220},
                {"id": "x1", "label": "X1", "type": "gain", "x": 420, "y": 220},
                {"id": "x2", "label": "X2", "type": "gain", "x": 590, "y": 220},
                {"id": "c", "label": "C(s)", "type": "output", "x": 760, "y": 220},
                {"id": "h", "label": "H", "type": "node", "x": 590, "y": 360},
            ],
            "edges": [
                {"id": "e-r-e", "source": "r", "target": "e", "gain": "1"},
                {"id": "e-e-x1", "source": "e", "target": "x1", "gain": "G1"},
                {"id": "e-x1-x2", "source": "x1", "target": "x2", "gain": "G2"},
                {"id": "e-x2-c", "source": "x2", "target": "c", "gain": "1"},
                {"id": "e-x2-h", "source": "x2", "target": "h", "gain": "1"},
                {"id": "e-h-e", "source": "h", "target": "e", "gain": "-H"},
            ],
        },
        "cascade-feedback": {
            "name": "Cascade with two feedback loops",
            "inputNodeId": "r",
            "outputNodeId": "y",
            "nodes": [
                {"id": "r", "label": "R(s)", "type": "input", "x": 60, "y": 220},
                {"id": "s1", "label": "Sum1", "type": "junction", "x": 210, "y": 220},
                {"id": "g1", "label": "G1", "type": "gain", "x": 360, "y": 220},
                {"id": "g2", "label": "G2", "type": "gain", "x": 510, "y": 220},
                {"id": "s2", "label": "Sum2", "type": "junction", "x": 660, "y": 220},
                {"id": "g3", "label": "G3", "type": "gain", "x": 810, "y": 220},
                {"id": "y", "label": "C(s)", "type": "output", "x": 960, "y": 220},
                {"id": "h1", "label": "H1", "type": "node", "x": 510, "y": 360},
                {"id": "h2", "label": "H2", "type": "node", "x": 810, "y": 80},
            ],
            "edges": [
                {"id": "e-r-s1", "source": "r", "target": "s1", "gain": "1"},
                {"id": "e-s1-g1", "source": "s1", "target": "g1", "gain": "G1"},
                {"id": "e-g1-g2", "source": "g1", "target": "g2", "gain": "G2"},
                {"id": "e-g2-s2", "source": "g2", "target": "s2", "gain": "1"},
                {"id": "e-s2-g3", "source": "s2", "target": "g3", "gain": "G3"},
                {"id": "e-g3-y", "source": "g3", "target": "y", "gain": "1"},
                {"id": "e-g2-h1", "source": "g2", "target": "h1", "gain": "1"},
                {"id": "e-h1-s1", "source": "h1", "target": "s1", "gain": "-H1"},
                {"id": "e-g3-h2", "source": "g3", "target": "h2", "gain": "1"},
                {"id": "e-h2-s2", "source": "h2", "target": "s2", "gain": "-H2"},
            ],
        },
    }


class GraphStore:
    def __init__(self) -> None:
        self._lock = Lock()
        self._graph = _initial_graph()

    def state(self) -> dict[str, Any]:
        with self._lock:
            return self._state_unlocked()

    def templates(self) -> list[dict[str, Any]]:
        templates = []
        for template_id, payload in _template_payloads().items():
            graph = SignalFlowGraph.from_dict(payload)
            templates.append({"id": template_id, "name": payload["name"], "graph": graph.to_dict()})
        return templates

    def load_template(self, template_id: str) -> dict[str, Any]:
        templates = _template_payloads()
        if template_id not in templates:
            raise ValueError(f"Template {template_id} does not exist.")
        return self.replace(SignalFlowGraph.from_dict(templates[template_id]))

    def replace(self, graph: SignalFlowGraph) -> dict[str, Any]:
        with self._lock:
            self._graph = graph
            return self._state_unlocked()

    def clear(self) -> dict[str, Any]:
        with self._lock:
            self._graph = SignalFlowGraph(nodes=[], edges=[], input_node_id="", output_node_id="")
            return self._state_unlocked()

    def add_node(self, payload: dict[str, Any]) -> dict[str, Any]:
        with self._lock:
            existing_ids = {node.id for node in self._graph.nodes}
            node_id = str(payload.get("id") or self._next_node_id(existing_ids))
            if node_id in existing_ids:
                raise ValueError(f"Node {node_id} already exists.")

            index = len(self._graph.nodes)
            node = GraphNode(
                id=node_id,
                label=str(payload.get("label") or self._next_label(payload.get("type", "node"))),
                type=payload.get("type", "node"),
                x=float(payload.get("x", 160 + index * 36)),
                y=float(payload.get("y", 140 + index * 24)),
            )
            nodes = [*self._graph.nodes, node]
            input_id = self._graph.input_node_id or node.id
            output_id = node.id if not self._graph.output_node_id or self._graph.output_node_id == input_id else self._graph.output_node_id
            self._graph = replace(self._graph, nodes=nodes, input_node_id=input_id, output_node_id=output_id)
            return self._state_unlocked()

    def add_edge(self, payload: dict[str, Any]) -> dict[str, Any]:
        with self._lock:
            source = str(payload.get("source", ""))
            target = str(payload.get("target", ""))
            node_ids = {node.id for node in self._graph.nodes}
            if source not in node_ids or target not in node_ids:
                raise ValueError("Edge source and target must both exist.")
            if source == target:
                raise ValueError("Self-loop edges are not supported in the workspace.")

            existing_ids = {edge.id for edge in self._graph.edges}
            edge_id = str(payload.get("id") or self._next_edge_id(source, target, existing_ids))
            if edge_id in existing_ids:
                raise ValueError(f"Edge {edge_id} already exists.")

            edge = GraphEdge(id=edge_id, source=source, target=target, gain=str(payload.get("gain", "1")).strip() or "1")
            self._graph = replace(self._graph, edges=[*self._graph.edges, edge])
            return self._state_unlocked()

    def update_node(self, node_id: str, payload: dict[str, Any]) -> dict[str, Any]:
        with self._lock:
            found = False
            nodes = []
            for node in self._graph.nodes:
                if node.id != node_id:
                    nodes.append(node)
                    continue
                found = True
                nodes.append(
                    replace(
                        node,
                        label=str(payload.get("label", node.label)),
                        type=payload.get("type", node.type),
                        x=float(payload.get("x", node.x)),
                        y=float(payload.get("y", node.y)),
                    )
                )
            if not found:
                raise ValueError(f"Node {node_id} does not exist.")
            self._graph = replace(self._graph, nodes=nodes)
            return self._state_unlocked()

    def update_edge(self, edge_id: str, payload: dict[str, Any]) -> dict[str, Any]:
        with self._lock:
            found = False
            edges = []
            for edge in self._graph.edges:
                if edge.id != edge_id:
                    edges.append(edge)
                    continue
                found = True
                edges.append(replace(edge, gain=str(payload.get("gain", edge.gain)).strip() or "1"))
            if not found:
                raise ValueError(f"Edge {edge_id} does not exist.")
            self._graph = replace(self._graph, edges=edges)
            return self._state_unlocked()

    def delete(self, ids: list[str]) -> dict[str, Any]:
        with self._lock:
            id_set = set(ids)
            deleted_node_ids = {node.id for node in self._graph.nodes if node.id in id_set}
            nodes = [node for node in self._graph.nodes if node.id not in id_set]
            edges = [
                edge
                for edge in self._graph.edges
                if edge.id not in id_set and edge.source not in deleted_node_ids and edge.target not in deleted_node_ids
            ]
            input_id = self._graph.input_node_id if self._graph.input_node_id not in deleted_node_ids else (nodes[0].id if nodes else "")
            output_id = self._graph.output_node_id if self._graph.output_node_id not in deleted_node_ids else (nodes[-1].id if nodes else "")
            self._graph = SignalFlowGraph(nodes=nodes, edges=edges, input_node_id=input_id, output_node_id=output_id)
            return self._state_unlocked()

    def auto_arrange(self) -> dict[str, Any]:
        with self._lock:
            ordered = sorted(
                self._graph.nodes,
                key=lambda node: (
                    node.id != self._graph.input_node_id,
                    node.id == self._graph.output_node_id,
                    node.label,
                ),
            )
            nodes = [
                replace(node, x=80 + index * 150, y=340 if node.type == "node" else 220)
                for index, node in enumerate(ordered)
            ]
            self._graph = replace(self._graph, nodes=nodes)
            return self._state_unlocked()

    def _state_unlocked(self) -> dict[str, Any]:
        analysis = MasonAnalyzer(self._graph).analyze() if self._graph.nodes else self._empty_analysis()
        return {"graph": self._graph.to_dict(), "analysis": analysis, "issues": self._validate()}

    def _validate(self) -> list[dict[str, str]]:
        issues: list[dict[str, str]] = []
        node_ids = {node.id for node in self._graph.nodes}

        if self._graph.input_node_id not in node_ids:
            issues.append({"id": "missing-input", "severity": "error", "message": "Input node is missing."})
        if self._graph.output_node_id not in node_ids:
            issues.append({"id": "missing-output", "severity": "error", "message": "Output node is missing."})

        for node in self._graph.nodes:
            incoming = [edge for edge in self._graph.edges if edge.target == node.id]
            outgoing = [edge for edge in self._graph.edges if edge.source == node.id]
            if node.id != self._graph.input_node_id and not incoming:
                issues.append({"id": f"no-in-{node.id}", "severity": "warning", "message": f"{node.label} has no incoming signal."})
            if node.id != self._graph.output_node_id and not outgoing:
                issues.append({"id": f"no-out-{node.id}", "severity": "warning", "message": f"{node.label} has no outgoing signal."})

        for edge in self._graph.edges:
            if edge.source not in node_ids or edge.target not in node_ids:
                issues.append({"id": f"dangling-{edge.id}", "severity": "error", "message": f"Edge {edge.id} references a missing node."})

        if not self._graph.edges:
            issues.append({"id": "empty-graph", "severity": "suggestion", "message": "Start by adding at least one directed connection."})

        return issues

    @staticmethod
    def _next_node_id(existing_ids: set[str]) -> str:
        index = len(existing_ids) + 1
        while f"X{index}" in existing_ids or f"x{index}" in existing_ids:
            index += 1
        return f"X{index}"

    def _next_label(self, node_type: str) -> str:
        if node_type == "gain":
            return f"G{sum(1 for node in self._graph.nodes if node.type == 'gain') + 1}"
        if node_type == "junction":
            return f"Sum{sum(1 for node in self._graph.nodes if node.type == 'junction') + 1}"
        return f"X{len(self._graph.nodes) + 1}"

    @staticmethod
    def _next_edge_id(source: str, target: str, existing_ids: set[str]) -> str:
        base = f"e-{source}-{target}"
        edge_id = base
        index = 1
        while edge_id in existing_ids:
            index += 1
            edge_id = f"{base}-{index}"
        return edge_id

    @staticmethod
    def _empty_analysis() -> dict[str, Any]:
        return {
            "adjacencyList": {},
            "paths": [],
            "forwardPaths": [],
            "loops": [],
            "nonTouchingLoops": [],
            "nonTouchingLoopSets": [],
            "delta": "1",
            "pathDeltas": [],
            "numerator": "0",
            "transferFunction": "0",
            "steps": [],
        }


graph_store = GraphStore()
