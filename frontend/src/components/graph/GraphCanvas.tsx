import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import cytoscape, { type Core, type EdgeSingular, type NodeSingular } from 'cytoscape';
import { Download, FileImage, Maximize2, MousePointer2, Trash2, ZoomIn, ZoomOut } from 'lucide-react';
import { motion } from 'motion/react';
import type { GraphEdge, GraphNode, NodeKind, SignalFlowGraph } from '../../types/graph';

export type EditorMode = 'select' | 'edge';

interface CanvasProps {
  graph: SignalFlowGraph;
  mode: EditorMode;
  highlightedEdgeIds: string[];
  isBusy?: boolean;
  onAddEdge: (source: string, target: string, gain: string) => Promise<void>;
  onUpdateNode: (nodeId: string, patch: Partial<GraphNode>) => Promise<void>;
  onUpdateEdge: (edgeId: string, patch: Partial<GraphEdge>) => Promise<void>;
  onDeleteElements: (ids: string[]) => Promise<void>;
  onModeChange: (mode: EditorMode) => void;
  onExportSvg: () => void;
}

type Selection =
  | { type: 'node'; id: string }
  | { type: 'edge'; id: string }
  | null;

const nodeColors: Record<NodeKind, string> = {
  input: '#10B981',
  output: '#EF4444',
  node: '#3B82F6',
  gain: '#8B5CF6',
  junction: '#06B6D4',
};

function toCanvasPosition(node: GraphNode, index: number) {
  const fallbackColumn = index % 6;
  const fallbackRow = Math.floor(index / 6);
  return {
    x: Number.isFinite(node.x) ? node.x : 160 + fallbackColumn * 160,
    y: Number.isFinite(node.y) ? node.y : 160 + fallbackRow * 120,
  };
}

function graphElements(graph: SignalFlowGraph) {
  return [
    ...graph.nodes.map((node, index) => ({
      group: 'nodes' as const,
      data: { id: node.id, label: node.label || node.id, type: node.type, color: nodeColors[node.type] },
      position: toCanvasPosition(node, index),
    })),
    ...graph.edges.map((edge) => ({
      group: 'edges' as const,
      data: { id: edge.id, source: edge.source, target: edge.target, gain: edge.gain },
    })),
  ];
}

function refreshViewport(cy: Core, fitGraph = true) {
  cy.resize();

  if (cy.nodes().length > 0) {
    if (fitGraph) {
      cy.fit(undefined, 70);
    }
    cy.center();
    cy.layout({ name: 'preset', fit: false, animate: false }).run();
  }

  cy.forceRender();
}

export function GraphCanvas({
  graph,
  mode,
  highlightedEdgeIds,
  isBusy = false,
  onAddEdge,
  onUpdateNode,
  onUpdateEdge,
  onDeleteElements,
  onModeChange,
  onExportSvg,
}: CanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<Core | null>(null);
  const sourceNodeRef = useRef<string | null>(null);
  const graphRef = useRef(graph);
  const highlightedEdgeIdsRef = useRef(highlightedEdgeIds);
  const modeRef = useRef(mode);
  const actionsRef = useRef({ onAddEdge, onUpdateNode });
  const viewportFrameRef = useRef<number | null>(null);
  const [selection, setSelection] = useState<Selection>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; targetId?: string } | null>(null);

  const selectedNode = useMemo(
    () => (selection?.type === 'node' ? graph.nodes.find((node) => node.id === selection.id) : undefined),
    [graph.nodes, selection],
  );

  const selectedEdge = useMemo(
    () => (selection?.type === 'edge' ? graph.edges.find((edge) => edge.id === selection.id) : undefined),
    [graph.edges, selection],
  );

  useEffect(() => {
    graphRef.current = graph;
  }, [graph]);

  useEffect(() => {
    highlightedEdgeIdsRef.current = highlightedEdgeIds;
  }, [highlightedEdgeIds]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    actionsRef.current = { onAddEdge, onUpdateNode };
  }, [onAddEdge, onUpdateNode]);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let initFrame: number | null = null;
    let resizeObserver: ResizeObserver | null = null;

    const scheduleViewportRefresh = (fitGraph = false) => {
      const cy = cyRef.current;
      if (!cy) return;

      if (viewportFrameRef.current !== null) {
        window.cancelAnimationFrame(viewportFrameRef.current);
      }

      viewportFrameRef.current = window.requestAnimationFrame(() => {
        viewportFrameRef.current = null;
        refreshViewport(cy, fitGraph);
      });
    };

    const applyGraphToCy = (cy: Core, nextGraph: SignalFlowGraph, nextHighlightedEdgeIds: string[], fitGraph = true) => {
      cy.batch(() => {
        cy.elements().remove();
        cy.add(graphElements(nextGraph));
      });

      cy.edges().removeClass('highlighted');
      nextHighlightedEdgeIds.forEach((edgeId) => cy.getElementById(edgeId).addClass('highlighted'));
      refreshViewport(cy, fitGraph);
      scheduleViewportRefresh(fitGraph);
    };

    const initialize = () => {
      const { width, height } = container.getBoundingClientRect();
      if (width === 0 || height === 0) {
        initFrame = window.requestAnimationFrame(initialize);
        return;
      }

      const cy = cytoscape({
        container,
        wheelSensitivity: 0.18,
        minZoom: 0.35,
        maxZoom: 2.5,
        boxSelectionEnabled: true,
        elements: [],
        style: [
          {
            selector: 'node',
            style: {
              width: 74,
              height: 42,
              shape: 'round-rectangle',
              'background-color': 'data(color)',
              'border-width': 1,
              'border-color': 'rgba(255,255,255,0.35)',
              color: '#fff',
              label: 'data(label)',
              'font-size': 12,
              'font-weight': 700,
              'text-valign': 'center',
              'text-halign': 'center',
              'text-outline-color': 'rgba(15,23,42,0.35)',
              'text-outline-width': 1,
            },
          },
          {
            selector: 'edge',
            style: {
              width: 2.5,
              'line-color': '#3B82F6',
              'target-arrow-color': '#3B82F6',
              'target-arrow-shape': 'triangle',
              'curve-style': 'bezier',
              'control-point-step-size': 52,
              label: 'data(gain)',
              color: '#C084FC',
              'font-size': 12,
              'font-weight': 700,
              'text-background-color': '#0F172A',
              'text-background-opacity': 0.82,
              'text-background-padding': '4px',
              'text-background-shape': 'roundrectangle',
              'text-rotation': 'autorotate',
            },
          },
          {
            selector: ':selected',
            style: {
              'border-width': 3,
              'border-color': '#10B981',
              'line-color': '#10B981',
              'target-arrow-color': '#10B981',
            },
          },
          {
            selector: '.highlighted',
            style: {
              width: 4,
              'line-color': '#22D3EE',
              'target-arrow-color': '#22D3EE',
              color: '#67E8F9',
            },
          },
          {
            selector: '.edge-source',
            style: {
              'border-width': 4,
              'border-color': '#22D3EE',
            },
          },
        ],
      });

      cy.on('tap', 'node', (event) => {
        const node = event.target as NodeSingular;
        if (modeRef.current === 'edge') {
          const sourceId = sourceNodeRef.current;
          if (!sourceId) {
            sourceNodeRef.current = node.id();
            cy.nodes().removeClass('edge-source');
            node.addClass('edge-source');
            return;
          }

          if (sourceId !== node.id()) {
            const gain = window.prompt('Edge gain', '1')?.trim() || '1';
            void actionsRef.current.onAddEdge(sourceId, node.id(), gain);
          }

          sourceNodeRef.current = null;
          cy.nodes().removeClass('edge-source');
          onModeChange('select');
          return;
        }

        setSelection({ type: 'node', id: node.id() });
      });

      cy.on('tap', 'edge', (event) => {
        const edge = event.target as EdgeSingular;
        setSelection({ type: 'edge', id: edge.id() });
      });

      cy.on('tap', (event) => {
        setContextMenu(null);
        if (event.target === cy) {
          setSelection(null);
          setSelectedIds([]);
          sourceNodeRef.current = null;
          cy.nodes().removeClass('edge-source');
        }
      });

      cy.on('select unselect', () => {
        setSelectedIds(cy.$(':selected').map((element) => element.id()));
      });

      cy.on('cxttap', (event) => {
        const targetId = event.target === cy ? undefined : event.target.id();
        if (targetId) cy.getElementById(targetId).select();
        setContextMenu({ x: event.renderedPosition.x, y: event.renderedPosition.y, targetId });
      });

      cy.on('dragfree', 'node', (event) => {
        const node = event.target as NodeSingular;
        const snapped = { x: Math.round(node.position().x / 40) * 40, y: Math.round(node.position().y / 40) * 40 };
        node.position(snapped);
        void actionsRef.current.onUpdateNode(node.id(), snapped);
      });

      cyRef.current = cy;
      applyGraphToCy(cy, graphRef.current, highlightedEdgeIdsRef.current, true);

      resizeObserver = new ResizeObserver(() => scheduleViewportRefresh(false));
      resizeObserver.observe(container);
    };

    initialize();

    return () => {
      if (initFrame !== null) {
        window.cancelAnimationFrame(initFrame);
      }
      if (viewportFrameRef.current !== null) {
        window.cancelAnimationFrame(viewportFrameRef.current);
        viewportFrameRef.current = null;
      }
      resizeObserver?.disconnect();
      cyRef.current?.destroy();
      cyRef.current = null;
    };
  }, [onModeChange]);

  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;

    const previousNodeCount = cy.nodes().length;
    cy.batch(() => {
      cy.elements().remove();
      cy.add(graphElements(graph));
    });

    cy.edges().removeClass('highlighted');
    highlightedEdgeIds.forEach((edgeId) => cy.getElementById(edgeId).addClass('highlighted'));

    const shouldFit = graph.nodes.length > previousNodeCount || previousNodeCount === 0;
    refreshViewport(cy, shouldFit);

    if (viewportFrameRef.current !== null) {
      window.cancelAnimationFrame(viewportFrameRef.current);
    }

    viewportFrameRef.current = window.requestAnimationFrame(() => {
      viewportFrameRef.current = null;
      refreshViewport(cy, shouldFit);
    });
  }, [graph, highlightedEdgeIds]);

  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;
    if (selection) cy.getElementById(selection.id).select();
  }, [selection]);

  const updateNode = (patch: Partial<GraphNode>) => {
    if (!selectedNode) return;
    void onUpdateNode(selectedNode.id, patch);
  };

  const updateEdge = (patch: Partial<GraphEdge>) => {
    if (!selectedEdge) return;
    void onUpdateEdge(selectedEdge.id, patch);
  };

  const deleteSelection = () => {
    const ids = selectedIds.length ? selectedIds : selection ? [selection.id] : [];
    if (!ids.length) return;

    void onDeleteElements(ids);
    setSelection(null);
    setSelectedIds([]);
    setContextMenu(null);
  };

  const zoomBy = (delta: number) => {
    const cy = cyRef.current;
    if (!cy) return;
    cy.zoom({
      level: Math.min(2.5, Math.max(0.35, cy.zoom() + delta)),
      renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 },
    });
  };

  const exportPng = () => {
    const cy = cyRef.current;
    if (!cy) return;
    const link = document.createElement('a');
    link.href = cy.png({ full: true, scale: 2, bg: '#0F172A' });
    link.download = 'signal-flow-graph.png';
    link.click();
  };

  return (
    <div className="relative h-full min-h-[600px] w-full flex-1 overflow-hidden bg-[#0F172A]">
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(59,130,246,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(59,130,246,0.16) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <div className="absolute top-4 right-4 flex gap-2 z-10">
        <button title="Select" onClick={() => onModeChange('select')} className={`canvas-icon ${mode === 'select' ? 'canvas-icon-active' : ''}`}>
          <MousePointer2 className="w-4 h-4" />
        </button>
        <button title="Zoom in" onClick={() => zoomBy(0.15)} className="canvas-icon">
          <ZoomIn className="w-4 h-4" />
        </button>
        <button title="Zoom out" onClick={() => zoomBy(-0.15)} className="canvas-icon">
          <ZoomOut className="w-4 h-4" />
        </button>
        <button title="Fit graph" onClick={() => cyRef.current?.fit(undefined, 70)} className="canvas-icon">
          <Maximize2 className="w-4 h-4" />
        </button>
        <button title="Export PNG" onClick={exportPng} className="canvas-icon">
          <FileImage className="w-4 h-4" />
        </button>
        <button title="Export SVG" onClick={onExportSvg} className="canvas-icon">
          <Download className="w-4 h-4" />
        </button>
      </div>

      {mode === 'edge' && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-4 left-4 z-10 px-4 py-2 rounded-lg bg-cyan-500/15 border border-cyan-400/30 text-cyan-100 text-sm backdrop-blur-xl"
        >
          Select source node, then target node
        </motion.div>
      )}

      {isBusy && (
        <div className="absolute left-4 top-16 z-10 rounded-lg border border-white/10 bg-[#111827]/90 px-3 py-2 text-xs text-gray-200 backdrop-blur-xl">
          Syncing graph...
        </div>
      )}

      <div ref={containerRef} className="absolute inset-0 z-[1] h-full min-h-[600px] w-full overflow-hidden" />

      {contextMenu && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute z-20 w-48 rounded-xl border border-white/15 bg-[#111827]/95 p-2 shadow-2xl backdrop-blur-xl"
          style={{ left: contextMenu.x, top: contextMenu.y }}
        >
          <button
            onClick={() => {
              if (contextMenu.targetId) {
                setSelection({
                  type: graph.nodes.some((node) => node.id === contextMenu.targetId) ? 'node' : 'edge',
                  id: contextMenu.targetId,
                });
              }
              setContextMenu(null);
            }}
            className="w-full rounded-lg px-3 py-2 text-left text-sm text-gray-200 hover:bg-white/10"
          >
            Inspect
          </button>
          <button onClick={deleteSelection} className="w-full rounded-lg px-3 py-2 text-left text-sm text-red-300 hover:bg-red-500/10">
            Delete selected
          </button>
          <button
            onClick={() => {
              cyRef.current?.fit(undefined, 70);
              setContextMenu(null);
            }}
            className="w-full rounded-lg px-3 py-2 text-left text-sm text-gray-200 hover:bg-white/10"
          >
            Fit to view
          </button>
        </motion.div>
      )}

      {(selectedNode || selectedEdge) && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute bottom-4 left-4 z-10 w-72 rounded-xl bg-[#1E293B]/90 border border-white/15 backdrop-blur-xl p-4 shadow-2xl"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-white text-sm font-semibold">{selectedNode ? 'Node' : 'Edge'} Inspector</h3>
            {selectedIds.length > 1 && <span className="text-xs text-cyan-300">{selectedIds.length} selected</span>}
            <button title="Delete selection" onClick={deleteSelection} className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-300">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          {selectedNode && (
            <div className="space-y-3">
              <label className="block text-xs text-gray-400">
                Label
                <input
                  value={selectedNode.label}
                  onChange={(event) => updateNode({ label: event.target.value })}
                  className="mt-1 w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm text-white outline-none focus:border-blue-400/70"
                />
              </label>
              <label className="block text-xs text-gray-400">
                Type
                <select
                  value={selectedNode.type}
                  onChange={(event) => updateNode({ type: event.target.value as NodeKind })}
                  className="mt-1 w-full rounded-lg bg-[#0F172A] border border-white/10 px-3 py-2 text-sm text-white outline-none focus:border-blue-400/70"
                >
                  <option value="input">Input</option>
                  <option value="output">Output</option>
                  <option value="node">Node</option>
                  <option value="gain">Gain</option>
                  <option value="junction">Junction</option>
                </select>
              </label>
            </div>
          )}

          {selectedEdge && (
            <label className="block text-xs text-gray-400">
              Gain
              <input
                value={selectedEdge.gain}
                onChange={(event) => updateEdge({ gain: event.target.value })}
                className="mt-1 w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm text-white outline-none focus:border-purple-400/70"
              />
            </label>
          )}
        </motion.div>
      )}
    </div>
  );
}
