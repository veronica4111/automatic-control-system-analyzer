from __future__ import annotations

from dataclasses import dataclass

from graph.directed_graph import DirectedGraph
from models.graph_models import GraphEdge, SignalFlowGraph


@dataclass(frozen=True)
class PathResult:
    id: str
    node_ids: list[str]
    edge_ids: list[str]
    gain: str

    def to_dict(self) -> dict[str, object]:
        return {"id": self.id, "nodeIds": self.node_ids, "edgeIds": self.edge_ids, "gain": self.gain}


@dataclass(frozen=True)
class LoopResult:
    id: str
    node_ids: list[str]
    edge_ids: list[str]
    gain: str

    def to_dict(self) -> dict[str, object]:
        return {"id": self.id, "nodeIds": self.node_ids, "edgeIds": self.edge_ids, "gain": self.gain}


@dataclass(frozen=True)
class NonTouchingLoopSet:
    id: str
    loop_ids: list[str]
    gain: str
    order: int

    def to_dict(self) -> dict[str, object]:
        return {"id": self.id, "loopIds": self.loop_ids, "gain": self.gain, "order": self.order}


class MasonAnalyzer:
    def __init__(self, graph: SignalFlowGraph) -> None:
        self.graph = graph
        self.directed_graph = DirectedGraph(graph)

    def analyze(self) -> dict[str, object]:
        paths = self.find_forward_paths()
        loops = self.find_loops()
        non_touching = self.find_non_touching_loop_sets(loops)
        delta = self._build_delta(loops, non_touching)
        path_deltas = self._path_deltas(paths, loops)
        numerator = (
            " + ".join(f"({path.gain})({path_deltas[index]['value']})" for index, path in enumerate(paths))
            if paths
            else "0"
        )

        response = {
            "adjacencyList": self.directed_graph.adjacency_labels(),
            "paths": [path.to_dict() for path in paths],
            "forwardPaths": [path.to_dict() for path in paths],
            "loops": [loop.to_dict() for loop in loops],
            "nonTouchingLoops": [item.to_dict() for item in non_touching],
            "nonTouchingLoopSets": [item.to_dict() for item in non_touching],
            "delta": delta,
            "pathDeltas": path_deltas,
            "numerator": numerator,
            "transferFunction": f"({numerator}) / ({delta})",
            "steps": [
                f"Detected {len(paths)} forward path(s) from input to output.",
                f"Detected {len(loops)} individual loop(s).",
                f"Detected {len(non_touching)} non-touching loop combination(s).",
                f"Delta = {delta}",
                f"T(s) = sum(Pk*Deltak) / Delta = ({numerator}) / ({delta})",
            ],
        }
        return response

    def find_forward_paths(self) -> list[PathResult]:
        paths: list[PathResult] = []

        def dfs(node_id: str, node_ids: list[str], edge_ids: list[str], gains: list[str]) -> None:
            if node_id == self.graph.output_node_id:
                paths.append(
                    PathResult(
                        id=f"P{len(paths) + 1}",
                        node_ids=node_ids,
                        edge_ids=edge_ids,
                        gain=self._multiply_gains(gains),
                    )
                )
                return

            for edge in self.directed_graph.outgoing(node_id):
                if edge.target in node_ids:
                    continue
                dfs(edge.target, [*node_ids, edge.target], [*edge_ids, edge.id], [*gains, edge.gain])

        dfs(self.graph.input_node_id, [self.graph.input_node_id], [], [])
        return paths

    def find_loops(self) -> list[LoopResult]:
        loops: list[LoopResult] = []
        seen: set[str] = set()

        for start_node in self.graph.nodes:
            def dfs(node_id: str, node_ids: list[str], edge_ids: list[str], gains: list[str]) -> None:
                for edge in self.directed_graph.outgoing(node_id):
                    if edge.target == start_node.id:
                        cycle_nodes = [*node_ids, start_node.id]
                        key = self._canonical_cycle_key(cycle_nodes)
                        if key not in seen:
                            seen.add(key)
                            loops.append(
                                LoopResult(
                                    id=f"L{len(loops) + 1}",
                                    node_ids=cycle_nodes,
                                    edge_ids=[*edge_ids, edge.id],
                                    gain=self._multiply_gains([*gains, edge.gain]),
                                )
                            )
                        continue

                    if edge.target in node_ids:
                        continue
                    dfs(edge.target, [*node_ids, edge.target], [*edge_ids, edge.id], [*gains, edge.gain])

            dfs(start_node.id, [start_node.id], [], [])

        return loops

    def find_non_touching_loop_sets(self, loops: list[LoopResult]) -> list[NonTouchingLoopSet]:
        sets: list[NonTouchingLoopSet] = []

        def visit(start_index: int, selected: list[LoopResult]) -> None:
            if len(selected) > 1:
                sets.append(
                    NonTouchingLoopSet(
                        id=",".join(loop.id for loop in selected),
                        loop_ids=[loop.id for loop in selected],
                        gain=self._multiply_gains([loop.gain for loop in selected]),
                        order=len(selected),
                    )
                )

            for index in range(start_index, len(loops)):
                candidate = loops[index]
                if all(not self._loops_touch(loop, candidate) for loop in selected):
                    visit(index + 1, [*selected, candidate])

        visit(0, [])
        return sets

    def _path_deltas(self, paths: list[PathResult], loops: list[LoopResult]) -> list[dict[str, object]]:
        deltas: list[dict[str, object]] = []
        for path in paths:
            untouched = [loop for loop in loops if not self._path_touches_loop(path, loop)]
            untouched_sets = self.find_non_touching_loop_sets(untouched)
            deltas.append(
                {
                    "pathId": path.id,
                    "value": self._build_delta(untouched, untouched_sets),
                    "untouchedLoopIds": [loop.id for loop in untouched],
                    "nonTouchingSets": [item.to_dict() for item in untouched_sets],
                }
            )
        return deltas

    @staticmethod
    def _multiply_gains(gains: list[str]) -> str:
        useful = [gain.strip() for gain in gains if gain.strip() and gain.strip() != "1"]
        if not useful:
            return "1"

        sign = 1
        normalized: list[str] = []
        for gain in useful:
            if gain.startswith("-"):
                sign *= -1
                normalized.append(gain[1:])
            else:
                normalized.append(gain)

        return f"{'-' if sign < 0 else ''}{'*'.join(normalized)}"

    @staticmethod
    def _canonical_cycle_key(node_ids: list[str]) -> str:
        cycle = node_ids[:-1]
        rotations = ["|".join([*cycle[index:], *cycle[:index]]) for index in range(len(cycle))]
        return sorted(rotations)[0]

    @staticmethod
    def _loops_touch(first: LoopResult, second: LoopResult) -> bool:
        first_nodes = set(first.node_ids)
        return any(node_id in first_nodes for node_id in second.node_ids)

    def _path_touches_loop(self, path: PathResult, loop: LoopResult) -> bool:
        path_nodes = set(path.node_ids)
        edge_by_id: dict[str, GraphEdge] = {edge.id: edge for edge in self.graph.edges}
        for edge_id in path.edge_ids:
            edge = edge_by_id.get(edge_id)
            if edge:
                path_nodes.add(edge.source)
                path_nodes.add(edge.target)
        return any(node_id in path_nodes for node_id in loop.node_ids)

    def _build_delta(self, loops: list[LoopResult], loop_sets: list[NonTouchingLoopSet]) -> str:
        terms = ["1"]
        for loop in loops:
            terms.append(f"- ({loop.gain})")
        for loop_set in loop_sets:
            operator = "+" if loop_set.order % 2 == 0 else "-"
            terms.append(f"{operator} ({loop_set.gain})")
        return " ".join(terms)

