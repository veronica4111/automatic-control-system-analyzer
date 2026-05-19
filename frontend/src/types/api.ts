import type { MasonAnalysis } from './analysis';
import type { GraphIssue, SignalFlowGraph } from './graph';

export interface GraphStateResponse {
  graph: SignalFlowGraph;
  analysis: MasonAnalysis;
  issues: GraphIssue[];
}

export interface GraphTemplate {
  id: string;
  name: string;
  graph: SignalFlowGraph;
}

export interface CreateNodeRequest {
  label?: string;
  type?: string;
  x?: number;
  y?: number;
}

export interface CreateEdgeRequest {
  source: string;
  target: string;
  gain?: string;
}
