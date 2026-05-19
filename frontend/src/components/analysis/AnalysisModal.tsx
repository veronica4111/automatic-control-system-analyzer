import { CheckCircle2, Download, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { MasonAnalysis } from '../../types/analysis';
import type { SignalFlowGraph } from '../../types/graph';

interface AnalysisModalProps {
  graph: SignalFlowGraph;
  analysis: MasonAnalysis;
  isOpen: boolean;
  onClose: () => void;
  onExport: () => void;
  onExportReport: () => void;
}

export function AnalysisModal({ graph, analysis, isOpen, onClose, onExport, onExportReport }: AnalysisModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 pointer-events-none"
          >
            <div className="w-full max-w-3xl bg-[#1E293B] border border-white/20 rounded-2xl shadow-2xl pointer-events-auto overflow-hidden">
              <div className="p-6 border-b border-white/10 bg-gradient-to-r from-blue-500/10 to-purple-600/10">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
                      <CheckCircle2 className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className="text-white text-xl font-semibold">Analysis Complete</h2>
                      <p className="text-gray-400 text-sm">Mason's Gain Formula Applied</p>
                    </div>
                  </div>
                  <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10 transition-colors">
                    <X className="w-5 h-5 text-gray-400" />
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-6 max-h-[68vh] overflow-y-auto">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    ['Nodes', graph.nodes.length, 'bg-blue-500/10 border-blue-500/20 text-blue-400'],
                    ['Edges', graph.edges.length, 'bg-purple-500/10 border-purple-500/20 text-purple-400'],
                    ['Paths', analysis.forwardPaths.length, 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400'],
                    ['Loops', analysis.loops.length, 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'],
                  ].map(([label, value, classes]) => (
                    <div key={label} className={`p-3 rounded-lg border ${classes}`}>
                      <p className="text-xs mb-1">{label}</p>
                      <p className="text-white text-2xl font-mono">{value}</p>
                    </div>
                  ))}
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                    <h3 className="text-white font-semibold mb-3">Forward Paths</h3>
                    <div className="space-y-2">
                      {analysis.forwardPaths.map((path) => (
                        <p key={path.id} className="p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-green-300 font-mono text-sm">
                          {path.id} = {path.gain}
                        </p>
                      ))}
                      {analysis.forwardPaths.length === 0 && <p className="text-gray-400 text-sm">No paths found.</p>}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                    <h3 className="text-white font-semibold mb-3">Feedback Loops</h3>
                    <div className="space-y-2">
                      {analysis.loops.map((loop) => (
                        <p key={loop.id} className="p-3 rounded-lg bg-orange-500/10 border border-orange-500/20 text-orange-300 font-mono text-sm">
                          {loop.id} = {loop.gain}
                        </p>
                      ))}
                      {analysis.loops.length === 0 && <p className="text-gray-400 text-sm">No loops found.</p>}
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-600/10 border border-blue-500/30">
                  <h3 className="text-white font-semibold mb-3">Step-by-step Calculation</h3>
                  <div className="space-y-2">
                    {analysis.steps.map((step, index) => (
                      <div key={step} className="flex gap-3 p-3 rounded-lg bg-white/10">
                        <span className="text-blue-300 font-mono text-sm">{index + 1}</span>
                        <p className="text-gray-200 text-sm font-mono break-words">{step}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-gradient-to-r from-green-500/20 to-emerald-600/20 border border-green-500/40">
                  <p className="text-gray-400 text-xs mb-2">Final Transfer Function</p>
                  <p className="text-green-300 text-lg font-mono break-words">T(s) = {analysis.transferFunction}</p>
                </div>
              </div>

              <div className="p-6 border-t border-white/10 bg-[#0F172A]/50 flex gap-3">
                <button onClick={onClose} className="flex-1 px-4 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white transition-all duration-200">
                  Close
                </button>
                <button
                  onClick={onExport}
                  className="flex-1 px-4 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white transition-all duration-200 flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Export JSON
                </button>
                <button
                  onClick={onExportReport}
                  className="flex-1 px-4 py-2.5 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white transition-all duration-200 flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Export PDF
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
