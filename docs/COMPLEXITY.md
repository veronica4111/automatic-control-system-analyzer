# Complexity Analysis

Let:

- `V` = node count
- `E` = edge count
- `P` = number of forward paths
- `L` = number of detected loops

## Adjacency List

- Build time: `O(V * E)` in the current readable implementation.
- Space: `O(V + E)`.

This can be optimized to `O(V + E)` by grouping edges in a single pass.

## Forward Path Detection

Uses DFS from input to output without revisiting nodes.

- Worst-case time: exponential in `V`, because the number of simple paths can be exponential.
- Space: `O(V)` recursion plus output storage `O(P * V)`.

## Loop Detection

Uses DFS cycle enumeration with canonical rotation keys to avoid duplicate cycles. This behaves similarly to simple-cycle enumeration and is suitable for educational graphs.

- Worst-case time: exponential in `V`.
- Space: `O(L * V)`.

For very large graphs, replacing this with a full Johnson simple-cycle implementation is the next scaling step.

## Non-touching Loop Detection

Enumerates valid loop combinations.

- Worst-case time: `O(2^L * V)`.
- Space: output-dependent.

## Rendering

Cytoscape handles interactive rendering efficiently for 100+ nodes. The app keeps graph state normalized and avoids DOM node rendering for every graph element.

