import { Calculator, CircleDot, Network, Route, TrendingUp } from 'lucide-react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import type { MasonAnalysis } from '../../types/analysis';
import type { SignalFlowGraph } from '../../types/graph';

interface AnalysisPanelProps {
  graph: SignalFlowGraph;
  analysis: MasonAnalysis;
  onHighlight: (edgeIds: string[]) => void;
}

function DetailCard({
  title,
  icon: Icon,
  color,
  children,
}: {
  title: string;
  icon: typeof TrendingUp;
  color: string;
  children: ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 rounded-xl bg-[#1E293B]/80 backdrop-blur-sm border border-white/10 hover:border-white/20 transition-all duration-200"
    >
      <div className="flex items-center gap-3 mb-3">
        <div className={`p-2 rounded-lg bg-gradient-to-br ${color}`}>
          <Icon className="w-4 h-4 text-white" />
        </div>
        <h3 className="text-white font-semibold text-sm">{title}</h3>
      </div>
      {children}
    </motion.div>
  );
}

export function AnalysisPanel({ graph, analysis, onHighlight }: AnalysisPanelProps) {
  const nodeLabel = (nodeId: string) => graph.nodes.find((node) => node.id === nodeId)?.label ?? nodeId;

  return (
    <div className="w-80 border-l border-white/10 bg-[#0F172A]/50 backdrop-blur-xl p-4 overflow-y-auto hidden xl:block">
      <div className="space-y-4">
        <div>
          <h2 className="text-gray-400 text-sm uppercase tracking-wider mb-1">Analysis Results</h2>
          <p className="text-gray-500 text-xs">Live Mason gain calculation from the current graph.</p>
        </div>

        <DetailCard title="Forward Paths" icon={TrendingUp} color="from-blue-500/30 to-blue-600/20">
          <div className="space-y-2">
            {analysis.forwardPaths.length === 0 && <p className="text-gray-400 text-sm">No input-output path detected.</p>}
            {analysis.forwardPaths.map((path) => (
              <button
                key={path.id}
                onMouseEnter={() => onHighlight(path.edgeIds)}
                onMouseLeave={() => onHighlight([])}
                className="w-full text-left px-3 py-2 rounded-lg bg-white/5 hover:bg-blue-500/10 text-gray-300 text-sm font-mono transition-colors"
              >
                {path.id}: {path.gain}
                <span className="block mt-1 text-[11px] text-gray-500 font-sans">
                  {path.nodeIds.map(nodeLabel).join(' -> ')}
                </span>
              </button>
            ))}
          </div>
        </DetailCard>

        <DetailCard title="Individual Loops" icon={CircleDot} color="from-purple-500/30 to-purple-600/20">
          <div className="space-y-2">
            {analysis.loops.length === 0 && <p className="text-gray-400 text-sm">No loops detected.</p>}
            {analysis.loops.map((loop) => (
              <button
                key={loop.id}
                onMouseEnter={() => onHighlight(loop.edgeIds)}
                onMouseLeave={() => onHighlight([])}
                className="w-full text-left px-3 py-2 rounded-lg bg-white/5 hover:bg-purple-500/10 text-gray-300 text-sm font-mono transition-colors"
              >
                {loop.id}: {loop.gain}
                <span className="block mt-1 text-[11px] text-gray-500 font-sans">
                  {loop.nodeIds.map(nodeLabel).join(' -> ')}
                </span>
              </button>
            ))}
          </div>
        </DetailCard>

        <DetailCard title="Non-touching Loops" icon={Network} color="from-cyan-500/30 to-cyan-600/20">
          <div className="space-y-2">
            {analysis.nonTouchingLoopSets.length === 0 && <p className="text-gray-400 text-sm">None detected.</p>}
            {analysis.nonTouchingLoopSets.map((set) => (
              <div key={set.id} className="px-3 py-2 rounded-lg bg-white/5 text-gray-300 text-sm font-mono">
                {set.loopIds.join(', ')}: {set.gain}
              </div>
            ))}
          </div>
        </DetailCard>

        <DetailCard title="Mason's Formula" icon={Calculator} color="from-green-500/30 to-emerald-600/20">
          <div className="space-y-3">
            <div>
              <p className="text-gray-400 text-xs mb-2">Delta:</p>
              <div className="px-3 py-2 rounded-lg bg-white/5 text-green-300 text-sm font-mono">{analysis.delta}</div>
            </div>
            <div>
              <p className="text-gray-400 text-xs mb-2">Path cofactors:</p>
              <div className="space-y-2">
                {analysis.pathDeltas.map((pathDelta) => (
                  <div key={pathDelta.pathId} className="px-3 py-2 rounded-lg bg-white/5 text-green-300 text-sm font-mono">
                    {pathDelta.pathId}: {pathDelta.value}
                  </div>
                ))}
              </div>
            </div>
            <div className="pt-3 border-t border-white/10">
              <p className="text-gray-400 text-xs mb-2">Transfer Function:</p>
              <div className="px-3 py-2.5 rounded-lg bg-gradient-to-r from-green-500/20 to-emerald-600/20 border border-green-500/30">
                <p className="text-green-300 font-mono text-sm break-words">T(s) = {analysis.transferFunction}</p>
              </div>
            </div>
          </div>
        </DetailCard>

        <DetailCard title="System Metrics" icon={Route} color="from-indigo-500/30 to-indigo-600/20">
          <div className="space-y-2">
            {[
              ['Nodes', graph.nodes.length],
              ['Edges', graph.edges.length],
              ['Forward Paths', analysis.forwardPaths.length],
              ['Feedback Loops', analysis.loops.length],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between text-sm">
                <span className="text-gray-400">{label}</span>
                <span className="text-white font-mono">{value}</span>
              </div>
            ))}
          </div>
        </DetailCard>
      </div>
    </div>
  );
}
