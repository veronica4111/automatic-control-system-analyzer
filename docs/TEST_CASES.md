# Test Cases

## Graph Editing

1. Add a node from the sidebar.
2. Add a gain block.
3. Enter edge mode and connect source to target.
4. Edit an edge gain from the inspector.
5. Drag a node and confirm it snaps to the grid.
6. Multi-select nodes and delete them.
7. Right-click a node or edge and use the context menu.

## Mason Analysis

1. Load the classic feedback template.
2. Confirm one forward path is detected.
3. Confirm one loop is detected.
4. Confirm `Delta = 1 - (-G1*G2*H)`.
5. Load the cascade feedback template.
6. Confirm multiple loops are detected.
7. Confirm non-touching loop combinations appear when loops share no nodes.

## Export

1. Export JSON from the navbar.
2. Export PNG from the canvas toolbar.
3. Export SVG from the canvas toolbar.
4. Open the analysis modal and export a printable PDF report.

## Validation

1. Delete all edges and confirm the sidebar reports an empty graph suggestion.
2. Add an isolated node and confirm disconnected node warnings.
3. Remove the output node and confirm an error appears.

