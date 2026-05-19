# UML Diagrams

## Component Diagram

```mermaid
flowchart LR
  App[React App] --> Navbar
  App --> Dashboard
  App --> Workspace
  App --> LearningMode
  Workspace --> Sidebar
  Workspace --> Canvas[Cytoscape Canvas]
  Workspace --> AnalysisPanel
  App --> MasonEngine[Mason Analysis Engine]
  Canvas --> GraphModel[SignalFlowGraph Model]
  Sidebar --> GraphValidation
  Server[Flask API] --> ServerAnalyzer[Analysis Route]
```

## Data Model

```mermaid
classDiagram
  class SignalFlowGraph {
    nodes: GraphNode[]
    edges: GraphEdge[]
    inputNodeId: string
    outputNodeId: string
  }
  class GraphNode {
    id: string
    label: string
    type: NodeKind
    x: number
    y: number
  }
  class GraphEdge {
    id: string
    source: string
    target: string
    gain: string
  }
  class MasonAnalysis {
    forwardPaths: GraphPath[]
    loops: GraphLoop[]
    nonTouchingLoopSets: NonTouchingLoopSet[]
    delta: string
    transferFunction: string
  }
  SignalFlowGraph "1" --> "*" GraphNode
  SignalFlowGraph "1" --> "*" GraphEdge
  MasonAnalysis --> SignalFlowGraph
```
