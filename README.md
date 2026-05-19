# Automatic Control System Analyzer

Automatic Control System Analyzer is a React + Flask tool for building signal-flow graphs and analyzing them with Mason's Gain Formula. The backend is the source of truth for graph data, graph mutations, validation status, and Mason analysis; the frontend renders the UI, sends API requests, and redraws Cytoscape from backend responses.

## Architecture

The app uses a backend-first graph workflow:

1. React loads the current graph with `GET /graph`.
2. UI actions call backend mutation endpoints such as `POST /graph/node` and `POST /graph/edge`.
3. Flask updates the in-memory graph store and returns the full refreshed graph state.
4. React stores only the backend response and rerenders Cytoscape from that data.
5. Mason analysis, path detection, loop detection, non-touching loop detection, delta, and transfer function calculation run in Flask.

The frontend does not generate fake graph data or run a fallback Mason analyzer.

## Folder Structure

```text
.
├── backend/
│   ├── app.py
│   ├── algorithms/
│   │   └── mason.py
│   ├── graph/
│   │   ├── directed_graph.py
│   │   └── graph_store.py
│   ├── models/
│   │   └── graph_models.py
│   └── routes/
│       └── graph_routes.py
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── analysis/
│   │   │   ├── graph/
│   │   │   ├── layout/
│   │   │   ├── sidebar/
│   │   │   └── ui/
│   │   ├── pages/
│   │   │   ├── Dashboard/
│   │   │   └── Workspace/
│   │   ├── services/
│   │   │   └── api/
│   │   ├── hooks/
│   │   ├── context/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── styles/
│   │   └── assets/
│   ├── public/
│   └── package.json
├── package.json
└── README.md
```

## API Endpoints

`GET /graph`
Returns the full graph state:

```json
{
  "graph": {
    "nodes": [{ "id": "X1", "label": "X1", "type": "node", "x": 300, "y": 200 }],
    "edges": [],
    "inputNodeId": "r",
    "outputNodeId": "c"
  },
  "analysis": {},
  "issues": []
}
```

`POST /graph/node`
Creates a node in the backend graph store and returns the updated state. Backend nodes include stable IDs, labels, types, and coordinates:

```json
{
  "id": "X1",
  "label": "X1",
  "type": "node",
  "x": 300,
  "y": 200
}
```

`POST /graph/edge`
Creates a directed edge and returns the updated state.

```json
{ "source": "r", "target": "c", "gain": "G" }
```

`POST /graph/analyze`
Runs Mason analysis on the backend's current graph, or on a supplied graph payload.

Additional UI support endpoints:

- `PATCH /graph/node/<node_id>` updates label, type, or position.
- `PATCH /graph/edge/<edge_id>` updates edge gain.
- `POST /graph/delete` deletes selected nodes/edges.
- `POST /graph/auto-arrange` arranges node positions on the backend.

## Setup

Install frontend dependencies:

```bash
npm install
```

Create and activate a Python virtual environment:

```bash
python -m venv .venv
.venv\Scripts\Activate.ps1
```

Install backend dependencies:

```bash
pip install -r backend/requirements.txt
```

Run the backend:

```bash
npm run backend
```

Run the frontend in a second terminal:

```bash
npm run dev
```

The backend defaults to `http://localhost:5000`; the frontend defaults to `http://localhost:5173`. Set `VITE_API_URL` if the backend runs elsewhere.

## Verification

```bash
npm run typecheck
npm run build
python -m py_compile backend/app.py backend/routes/graph_routes.py backend/graph/graph_store.py backend/models/graph_models.py backend/algorithms/mason.py
```

## Graph Synchronization

`frontend/src/hooks/useGraphState.ts` owns the API-backed graph state. Components call hook methods such as `addNode`, `addEdge`, `updateNode`, and `autoArrange`. Each method waits for Flask to return the full updated graph state, then React passes that graph into `GraphCanvas`.

`GraphCanvas` converts backend nodes into Cytoscape elements with:

```ts
{
  data: { id: node.id, label: node.label },
  position: { x: node.x, y: node.y }
}
```

After each backend graph update, Cytoscape replaces its elements, calls `resize()`, and fits the viewport when new nodes are added so newly created nodes appear immediately.
