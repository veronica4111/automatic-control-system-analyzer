import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { graphApi } from '../services/api/graphApi';
import type { MasonAnalysis } from '../types/analysis';
import type { GraphTemplate } from '../types/api';
import type { GraphIssue, NodeKind, SignalFlowGraph } from '../types/graph';

const MAX_HISTORY_LENGTH = 100;

interface GraphState {
  graph: SignalFlowGraph | null;
  analysis: MasonAnalysis | null;
  issues: GraphIssue[];
  templates: GraphTemplate[];
  isLoading: boolean;
  isMutating: boolean;
  error: string | null;
}

interface GraphHistory {
  undoStack: SignalFlowGraph[];
  redoStack: SignalFlowGraph[];
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unexpected API error.';
}

function cloneGraph(graph: SignalFlowGraph): SignalFlowGraph {
  return {
    nodes: graph.nodes.map((node) => ({ ...node })),
    edges: graph.edges.map((edge) => ({ ...edge })),
    inputNodeId: graph.inputNodeId,
    outputNodeId: graph.outputNodeId,
  };
}

function graphsEqual(first: SignalFlowGraph | null, second: SignalFlowGraph | null): boolean {
  if (!first || !second) return first === second;
  return JSON.stringify(first) === JSON.stringify(second);
}

export function useGraphState() {
  const [state, setState] = useState<GraphState>({
    graph: null,
    analysis: null,
    issues: [],
    templates: [],
    isLoading: true,
    isMutating: false,
    error: null,
  });
  const [history, setHistory] = useState<GraphHistory>({ undoStack: [], redoStack: [] });
  const historyRef = useRef<GraphHistory>(history);

  const setHistoryState = useCallback((updater: (current: GraphHistory) => GraphHistory) => {
    setHistory((current) => {
      const next = updater(current);
      historyRef.current = next;
      return next;
    });
  }, []);

  useEffect(() => {
    historyRef.current = history;
  }, [history]);

  const applyState = useCallback((next: { graph: SignalFlowGraph; analysis: MasonAnalysis; issues: GraphIssue[] }) => {
    setState((current) => ({
      ...current,
      graph: next.graph,
      analysis: next.analysis,
      issues: next.issues,
      isLoading: false,
      isMutating: false,
      error: null,
    }));
  }, []);

  const recordPreviousGraph = useCallback((previous: SignalFlowGraph | null, next: SignalFlowGraph) => {
    if (!previous || graphsEqual(previous, next)) return;

    setHistoryState((current) => ({
      undoStack: [...current.undoStack, cloneGraph(previous)].slice(-MAX_HISTORY_LENGTH),
      redoStack: [],
    }));
  }, [setHistoryState]);

  const refresh = useCallback(async () => {
    setState((current) => ({ ...current, isLoading: !current.graph, error: null }));
    try {
      applyState(await graphApi.getGraph());
    } catch (error) {
      setState((current) => ({ ...current, isLoading: false, isMutating: false, error: errorMessage(error) }));
    }
  }, [applyState]);

  const mutate = useCallback(
    async (operation: () => Promise<{ graph: SignalFlowGraph; analysis: MasonAnalysis; issues: GraphIssue[] }>) => {
      const previousGraph = state.graph ? cloneGraph(state.graph) : null;
      setState((current) => ({ ...current, isMutating: true, error: null }));
      try {
        const next = await operation();
        recordPreviousGraph(previousGraph, next.graph);
        applyState(next);
        return next;
      } catch (error) {
        const message = errorMessage(error);
        setState((current) => ({ ...current, isMutating: false, error: message }));
        throw new Error(message);
      }
    },
    [applyState, recordPreviousGraph, state.graph],
  );

  const restoreGraph = useCallback(
    async (target: SignalFlowGraph, direction: 'undo' | 'redo') => {
      const currentGraph = state.graph ? cloneGraph(state.graph) : null;
      if (!currentGraph) return null;

      setState((current) => ({ ...current, isMutating: true, error: null }));
      try {
        const next = await graphApi.replaceGraph(target);
        setHistoryState((current) => {
          if (direction === 'undo') {
            return {
              undoStack: current.undoStack.slice(0, -1),
              redoStack: [...current.redoStack, currentGraph].slice(-MAX_HISTORY_LENGTH),
            };
          }

          return {
            undoStack: [...current.undoStack, currentGraph].slice(-MAX_HISTORY_LENGTH),
            redoStack: current.redoStack.slice(0, -1),
          };
        });
        applyState(next);
        return next;
      } catch (error) {
        const message = errorMessage(error);
        setState((current) => ({ ...current, isMutating: false, error: message }));
        throw new Error(message);
      }
    },
    [applyState, setHistoryState, state.graph],
  );

  const undo = useCallback(async () => {
    const previousGraph = historyRef.current.undoStack[historyRef.current.undoStack.length - 1];
    if (!previousGraph) return null;
    return restoreGraph(previousGraph, 'undo');
  }, [restoreGraph]);

  const redo = useCallback(async () => {
    const nextGraph = historyRef.current.redoStack[historyRef.current.redoStack.length - 1];
    if (!nextGraph) return null;
    return restoreGraph(nextGraph, 'redo');
  }, [restoreGraph]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    let ignore = false;
    graphApi
      .getTemplates()
      .then((payload) => {
        if (!ignore) {
          setState((current) => ({ ...current, templates: payload.templates }));
        }
      })
      .catch(() => undefined);
    return () => {
      ignore = true;
    };
  }, []);

  return useMemo(
    () => ({
      ...state,
      refresh,
      addNode: (type: NodeKind, label: string) => mutate(() => graphApi.createNode({ type, label })),
      addEdge: (source: string, target: string, gain: string) => mutate(() => graphApi.createEdge({ source, target, gain })),
      updateNode: (nodeId: string, patch: Partial<SignalFlowGraph['nodes'][number]>) => mutate(() => graphApi.updateNode(nodeId, patch)),
      updateEdge: (edgeId: string, patch: Partial<SignalFlowGraph['edges'][number]>) => mutate(() => graphApi.updateEdge(edgeId, patch)),
      deleteElements: (ids: string[]) => mutate(() => graphApi.deleteElements(ids)),
      autoArrange: () => mutate(() => graphApi.autoArrange()),
      loadTemplate: (templateId: string) => mutate(() => graphApi.loadTemplate(templateId)),
      replaceGraph: (graph: SignalFlowGraph) => mutate(() => graphApi.replaceGraph(graph)),
      clearCanvas: () => mutate(() => graphApi.clearGraph()),
      undo,
      redo,
      canUndo: history.undoStack.length > 0 && !state.isMutating,
      canRedo: history.redoStack.length > 0 && !state.isMutating,
      analyze: async () => {
        setState((current) => ({ ...current, isMutating: true, error: null }));
        const result = await graphApi.analyze();
        setState((current) => ({ ...current, analysis: result, isMutating: false, error: null }));
        return result;
      },
    }),
    [history.redoStack.length, history.undoStack.length, mutate, redo, refresh, state, undo],
  );
}
