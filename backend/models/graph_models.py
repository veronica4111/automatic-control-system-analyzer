from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Literal

NodeType = Literal["input", "output", "node", "gain", "junction"]


@dataclass(frozen=True)
class GraphNode:
    id: str
    label: str
    type: NodeType
    x: float = 0
    y: float = 0

    @classmethod
    def from_dict(cls, payload: dict[str, Any]) -> "GraphNode":
        return cls(
            id=str(payload["id"]),
            label=str(payload.get("label", payload["id"])),
            type=payload.get("type", "node"),
            x=float(payload.get("x", 0)),
            y=float(payload.get("y", 0)),
        )

    def to_dict(self) -> dict[str, Any]:
        return {"id": self.id, "label": self.label, "type": self.type, "x": self.x, "y": self.y}


@dataclass(frozen=True)
class GraphEdge:
    id: str
    source: str
    target: str
    gain: str = "1"

    @classmethod
    def from_dict(cls, payload: dict[str, Any]) -> "GraphEdge":
        return cls(
            id=str(payload["id"]),
            source=str(payload["source"]),
            target=str(payload["target"]),
            gain=str(payload.get("gain", "1")).strip() or "1",
        )

    def to_dict(self) -> dict[str, Any]:
        return {"id": self.id, "source": self.source, "target": self.target, "gain": self.gain}


@dataclass(frozen=True)
class SignalFlowGraph:
    nodes: list[GraphNode]
    edges: list[GraphEdge]
    input_node_id: str
    output_node_id: str

    @classmethod
    def from_dict(cls, payload: dict[str, Any]) -> "SignalFlowGraph":
        required = ("nodes", "edges", "inputNodeId", "outputNodeId")
        missing = [key for key in required if key not in payload]
        if missing:
            raise ValueError(f"Missing required field(s): {', '.join(missing)}")

        nodes = [GraphNode.from_dict(item) for item in payload["nodes"]]
        edges = [GraphEdge.from_dict(item) for item in payload["edges"]]
        node_ids = {node.id for node in nodes}

        if not nodes and not edges:
            return cls(nodes=[], edges=[], input_node_id="", output_node_id="")

        if payload["inputNodeId"] not in node_ids:
            raise ValueError("inputNodeId does not match any node.")
        if payload["outputNodeId"] not in node_ids:
            raise ValueError("outputNodeId does not match any node.")

        for edge in edges:
            if edge.source not in node_ids or edge.target not in node_ids:
                raise ValueError(f"Edge {edge.id} references a missing node.")

        return cls(
            nodes=nodes,
            edges=edges,
            input_node_id=str(payload["inputNodeId"]),
            output_node_id=str(payload["outputNodeId"]),
        )

    def to_dict(self) -> dict[str, Any]:
        return {
            "nodes": [node.to_dict() for node in self.nodes],
            "edges": [edge.to_dict() for edge in self.edges],
            "inputNodeId": self.input_node_id,
            "outputNodeId": self.output_node_id,
        }
