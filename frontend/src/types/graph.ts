export type NodeKind = 'input' | 'output' | 'node' | 'gain' | 'junction';

export interface GraphNode {
  id: string;
  label: string;
  type: NodeKind;
  x: number;
  y: number;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  gain: string;
}

export interface SignalFlowGraph {
  nodes: GraphNode[];
  edges: GraphEdge[];
  inputNodeId: string;
  outputNodeId: string;
}

export interface GraphIssue {
  id: string;
  severity: 'warning' | 'error' | 'suggestion';
  message: string;
}
