export interface GraphPath {
  id: string;
  nodeIds: string[];
  edgeIds: string[];
  gain: string;
}

export interface GraphLoop {
  id: string;
  nodeIds: string[];
  edgeIds: string[];
  gain: string;
}

export interface NonTouchingLoopSet {
  id: string;
  loopIds: string[];
  gain: string;
  order: number;
}

export interface PathDelta {
  pathId: string;
  value: string;
  untouchedLoopIds: string[];
  nonTouchingSets: NonTouchingLoopSet[];
}

export interface MasonAnalysis {
  adjacencyList: Record<string, string[]>;
  forwardPaths: GraphPath[];
  loops: GraphLoop[];
  nonTouchingLoopSets: NonTouchingLoopSet[];
  delta: string;
  pathDeltas: PathDelta[];
  numerator: string;
  transferFunction: string;
  steps: string[];
}
