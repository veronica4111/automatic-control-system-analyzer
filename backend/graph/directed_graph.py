from __future__ import annotations

from collections import defaultdict

from models.graph_models import GraphEdge, SignalFlowGraph


class DirectedGraph:
    def __init__(self, graph: SignalFlowGraph) -> None:
        self.graph = graph
        self.adjacency: dict[str, list[GraphEdge]] = defaultdict(list)
        for node in graph.nodes:
            self.adjacency[node.id] = []
        for edge in graph.edges:
            self.adjacency[edge.source].append(edge)

    def outgoing(self, node_id: str) -> list[GraphEdge]:
        return self.adjacency.get(node_id, [])

    def adjacency_labels(self) -> dict[str, list[str]]:
        labels = {node.id: node.label for node in self.graph.nodes}
        return {
            labels[node_id]: [f"{labels.get(edge.target, edge.target)} ({edge.gain})" for edge in edges]
            for node_id, edges in self.adjacency.items()
        }

