import { lazy, Suspense, useState } from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import { Toaster, toast } from 'sonner';
import { AnalysisPanel } from './components/analysis/AnalysisPanel';
import { Navbar, type AppPage } from './components/layout/Navbar';
import { GraphCanvas, type EditorMode } from './components/graph/GraphCanvas';
import { Sidebar } from './components/sidebar/Sidebar';
import { useGraphState } from './hooks/useGraphState';
import type { GraphEdge, GraphNode, NodeKind } from './types/graph';
import { exportGraphSvg } from './utils/graphPresentation';

const Dashboard = lazy(() => import('./pages/Dashboard/Dashboard').then((module) => ({ default: module.Dashboard })));
const LearningMode = lazy(() => import('./pages/Workspace/LearningMode').then((module) => ({ default: module.LearningMode })));
const AnalysisModal = lazy(() => import('./components/analysis/AnalysisModal').then((module) => ({ default: module.AnalysisModal })));

export default function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [activePage, setActivePage] = useState<AppPage>('workspace');
  const [showAnalysisModal, setShowAnalysisModal] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [mode, setMode] = useState<EditorMode>('select');
  const [highlightedEdgeIds, setHighlightedEdgeIds] = useState<string[]>([]);
  const graphState = useGraphState();
  const { graph, analysis, issues, templates, isLoading, isMutating, error } = graphState;

  const handleAddNode = async (type: NodeKind = 'node') => {
    try {
      const next = await graphState.addNode(type, '');
      const created = next.graph.nodes[next.graph.nodes.length - 1];
      toast.success(`${created.label} added to canvas`);
    } catch (requestError) {
      toast.error('Could not add node', { description: requestError instanceof Error ? requestError.message : 'Backend request failed.' });
    }
  };

  const handleAddEdge = () => {
    setMode('edge');
    toast.info('Edge mode activated', {
      description: 'Select a source node, then a target node.',
    });
  };

  const handleCreateEdge = async (source: string, target: string, gain: string) => {
    try {
      await graphState.addEdge(source, target, gain);
      toast.success('Edge added to canvas');
    } catch (requestError) {
      toast.error('Could not add edge', { description: requestError instanceof Error ? requestError.message : 'Backend request failed.' });
    }
  };

  const handleUpdateNode = async (nodeId: string, patch: Partial<GraphNode>) => {
    try {
      await graphState.updateNode(nodeId, patch);
    } catch (requestError) {
      toast.error('Could not update node', { description: requestError instanceof Error ? requestError.message : 'Backend request failed.' });
    }
  };

  const handleUpdateEdge = async (edgeId: string, patch: Partial<GraphEdge>) => {
    try {
      await graphState.updateEdge(edgeId, patch);
    } catch (requestError) {
      toast.error('Could not update edge', { description: requestError instanceof Error ? requestError.message : 'Backend request failed.' });
    }
  };

  const handleDeleteElements = async (ids: string[]) => {
    try {
      await graphState.deleteElements(ids);
      toast.success('Selection deleted');
    } catch (requestError) {
      toast.error('Could not delete selection', { description: requestError instanceof Error ? requestError.message : 'Backend request failed.' });
    }
  };

  const handleAnalyze = async () => {
    try {
      const backendResult = await graphState.analyze();
      setShowAnalysisModal(true);
      toast.success('Backend analysis complete', {
        description: `${backendResult.forwardPaths.length} path(s), ${backendResult.loops.length} loop(s) analyzed.`,
      });
    } catch (requestError) {
      toast.error('Analysis failed', { description: requestError instanceof Error ? requestError.message : 'Backend request failed.' });
    }
  };

  const handleAutoArrange = async () => {
    try {
      await graphState.autoArrange();
      toast.success('Graph arranged');
    } catch (requestError) {
      toast.error('Could not arrange graph', { description: requestError instanceof Error ? requestError.message : 'Backend request failed.' });
    }
  };

  const handleUndo = async () => {
    try {
      const restored = await graphState.undo();
      if (restored) {
        setHighlightedEdgeIds([]);
        toast.success('Undo complete');
      }
    } catch (requestError) {
      toast.error('Could not undo action', { description: requestError instanceof Error ? requestError.message : 'Backend request failed.' });
    }
  };

  const handleRedo = async () => {
    try {
      const restored = await graphState.redo();
      if (restored) {
        setHighlightedEdgeIds([]);
        toast.success('Redo complete');
      }
    } catch (requestError) {
      toast.error('Could not redo action', { description: requestError instanceof Error ? requestError.message : 'Backend request failed.' });
    }
  };

  const handleClearCanvas = async () => {
    try {
      await graphState.clearCanvas();
      setMode('select');
      setHighlightedEdgeIds([]);
      setShowClearConfirm(false);
      toast.success('Canvas cleared');
    } catch (requestError) {
      toast.error('Could not clear canvas', { description: requestError instanceof Error ? requestError.message : 'Backend request failed.' });
    }
  };

  const handleSave = async () => {
    await graphState.refresh();
    toast.success('Graph synchronized with backend');
  };

  const handleExport = () => {
    if (!graph || !analysis) return;
    const blob = new Blob([JSON.stringify({ graph, analysis }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'control-system-analysis.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExportSvg = () => {
    if (!graph) return;
    const blob = new Blob([exportGraphSvg(graph)], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'signal-flow-graph.svg';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExportReport = () => {
    if (!graph || !analysis) return;
    const reportWindow = window.open('', '_blank', 'width=900,height=700');
    if (!reportWindow) {
      toast.error('Popup blocked', { description: 'Allow popups to print the PDF report.' });
      return;
    }

    reportWindow.document.write(`
      <html>
        <head>
          <title>Mason Analysis Report</title>
          <style>
            body { font-family: Inter, Arial, sans-serif; padding: 32px; color: #0f172a; }
            h1 { margin-bottom: 4px; }
            code, pre { background: #eef2ff; padding: 8px; border-radius: 8px; display: block; white-space: pre-wrap; }
            section { margin: 24px 0; }
          </style>
        </head>
        <body>
          <h1>Automatic Control System Analyzer</h1>
          <p>Mason's Gain Formula report</p>
          <section><h2>Metrics</h2><p>Nodes: ${graph.nodes.length} | Edges: ${graph.edges.length}</p></section>
          <section><h2>Forward Paths</h2><pre>${analysis.forwardPaths.map((path) => `${path.id} = ${path.gain}`).join('\n') || 'None'}</pre></section>
          <section><h2>Loops</h2><pre>${analysis.loops.map((loop) => `${loop.id} = ${loop.gain}`).join('\n') || 'None'}</pre></section>
          <section><h2>Delta</h2><code>${analysis.delta}</code></section>
          <section><h2>Transfer Function</h2><code>T(s) = ${analysis.transferFunction}</code></section>
        </body>
      </html>
    `);
    reportWindow.document.close();
    reportWindow.focus();
    reportWindow.print();
  };

  const handleLoadTemplate = async (templateId: string) => {
    try {
      await graphState.loadTemplate(templateId);
      setActivePage('workspace');
      toast.success('Template loaded from backend');
    } catch (requestError) {
      toast.error('Could not load template', { description: requestError instanceof Error ? requestError.message : 'Backend request failed.' });
    }
  };

  return (
    <div className={`size-full flex flex-col ${darkMode ? 'dark' : ''}`}>
      <Toaster theme={darkMode ? 'dark' : 'light'} position="top-right" />
      {graph && analysis && (
        <Suspense fallback={null}>
          <AnalysisModal
            graph={graph}
            analysis={analysis}
            isOpen={showAnalysisModal}
            onClose={() => setShowAnalysisModal(false)}
            onExport={handleExport}
            onExportReport={handleExportReport}
          />
        </Suspense>
      )}

      {showClearConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-red-300/20 bg-[#111827]/95 p-5 shadow-2xl shadow-red-950/30">
            <div className="mb-4 flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="rounded-xl border border-red-300/20 bg-red-500/15 p-2 text-red-200">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-white">Clear Canvas</h2>
                  <p className="mt-1 text-sm text-gray-300">Are you sure you want to clear the canvas?</p>
                </div>
              </div>
              <button
                title="Cancel"
                onClick={() => setShowClearConfirm(false)}
                className="rounded-lg p-2 text-gray-300 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white transition hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                onClick={() => void handleClearCanvas()}
                disabled={isMutating}
                className="inline-flex items-center gap-2 rounded-xl border border-red-300/30 bg-red-500/20 px-4 py-2 text-sm text-red-50 transition hover:-translate-y-0.5 hover:bg-red-500/30 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" />
                Clear Canvas
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="size-full bg-[#0F172A] flex flex-col">
        <Navbar
          darkMode={darkMode}
          activePage={activePage}
          onToggleDarkMode={() => setDarkMode(!darkMode)}
          onPageChange={setActivePage}
          onExport={handleExport}
        />

        {isLoading && (
          <div className="flex flex-1 items-center justify-center bg-[#0F172A] text-sm text-gray-300">Loading graph from backend...</div>
        )}

        {!isLoading && error && !graph && (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-[#0F172A] text-sm text-red-200">
            <p>{error}</p>
            <button onClick={graphState.refresh} className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white">
              Retry
            </button>
          </div>
        )}

        {graph && analysis && activePage === 'dashboard' && (
          <Suspense fallback={<div className="flex-1 bg-[#0F172A]" />}>
            <Dashboard templates={templates} onOpenWorkspace={() => setActivePage('workspace')} onLoadTemplate={handleLoadTemplate} />
          </Suspense>
        )}

        {graph && analysis && activePage === 'learning' && (
          <Suspense fallback={<div className="flex-1 bg-[#0F172A]" />}>
            <LearningMode analysis={analysis} onHighlight={(edgeIds) => setHighlightedEdgeIds(edgeIds)} />
          </Suspense>
        )}

        {graph && analysis && activePage === 'workspace' && (
          <div className="flex min-h-0 flex-1 overflow-hidden">
            <Sidebar
              mode={mode}
              issues={issues}
              templates={templates}
              canUndo={graphState.canUndo}
              canRedo={graphState.canRedo}
              isBusy={isMutating}
              onAddNode={() => void handleAddNode('node')}
              onAddEdge={handleAddEdge}
              onAddGain={() => void handleAddNode('gain')}
              onAddSummingJunction={() => void handleAddNode('junction')}
              onAutoArrange={() => void handleAutoArrange()}
              onLoadTemplate={handleLoadTemplate}
              onUndo={() => void handleUndo()}
              onRedo={() => void handleRedo()}
              onClearCanvas={() => setShowClearConfirm(true)}
              onAnalyze={handleAnalyze}
              onSave={() => void handleSave()}
            />

            <GraphCanvas
              graph={graph}
              mode={mode}
              highlightedEdgeIds={highlightedEdgeIds}
              isBusy={isMutating}
              onAddEdge={handleCreateEdge}
              onUpdateNode={handleUpdateNode}
              onUpdateEdge={handleUpdateEdge}
              onDeleteElements={handleDeleteElements}
              onModeChange={setMode}
              onExportSvg={handleExportSvg}
            />

            <AnalysisPanel graph={graph} analysis={analysis} onHighlight={(edgeIds) => setHighlightedEdgeIds(edgeIds)} />
          </div>
        )}
      </div>
    </div>
  );
}
