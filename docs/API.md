# API Documentation

Base URL:

```text
http://localhost:5000
```

## GET /health

Returns backend health.

Response:

```json
{
  "ok": true,
  "service": "automatic-control-system-analyzer-python"
}
```

## POST /graph/analyze

Runs Mason's Gain Formula analysis for a Signal Flow Graph.

Request:

```json
{
  "inputNodeId": "r",
  "outputNodeId": "c",
  "nodes": [
    { "id": "r", "label": "R(s)", "type": "input", "x": 80, "y": 220 },
    { "id": "c", "label": "C(s)", "type": "output", "x": 760, "y": 220 }
  ],
  "edges": [
    { "id": "e-r-c", "source": "r", "target": "c", "gain": "G" }
  ]
}
```

Response:

```json
{
  "paths": [{ "id": "P1", "nodeIds": ["r", "c"], "edgeIds": ["e-r-c"], "gain": "G" }],
  "forwardPaths": [{ "id": "P1", "nodeIds": ["r", "c"], "edgeIds": ["e-r-c"], "gain": "G" }],
  "loops": [],
  "nonTouchingLoops": [],
  "nonTouchingLoopSets": [],
  "delta": "1",
  "pathDeltas": [{ "pathId": "P1", "value": "1", "untouchedLoopIds": [], "nonTouchingSets": [] }],
  "numerator": "(G)(1)",
  "transferFunction": "((G)(1)) / (1)"
}
```

