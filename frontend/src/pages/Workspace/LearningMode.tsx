import { ArrowRight, BookOpen, Sigma } from 'lucide-react';
import { motion } from 'motion/react';
import type { MasonAnalysis } from '../../types/analysis';

interface LearningModeProps {
  analysis: MasonAnalysis;
  onHighlight: (edgeIds: string[]) => void;
}

export function LearningMode({ analysis, onHighlight }: LearningModeProps) {
  const lessons = [
    {
      title: '1. Find every forward path',
      body: 'A forward path starts at the input node and reaches the output node without repeating nodes.',
      detail: `${analysis.forwardPaths.length} path(s): ${analysis.forwardPaths.map((path) => `${path.id}=${path.gain}`).join(', ') || 'none'}`,
    },
    {
      title: '2. Detect closed loops',
      body: 'A loop starts and ends on the same node without visiting any other node twice.',
      detail: `${analysis.loops.length} loop(s): ${analysis.loops.map((loop) => `${loop.id}=${loop.gain}`).join(', ') || 'none'}`,
    },
    {
      title: '3. Group non-touching loops',
      body: 'Loops are non-touching when they share no nodes. Their products alternate signs in Delta.',
      detail: `${analysis.nonTouchingLoopSets.length} non-touching group(s)`,
    },
    {
      title: '4. Assemble Mason formula',
      body: 'Each forward path gain is multiplied by its cofactor, then divided by the graph determinant.',
      detail: `T(s) = ${analysis.transferFunction}`,
    },
  ];

  return (
    <div className="flex-1 overflow-y-auto bg-[#0F172A] p-6">
      <div className="mx-auto grid max-w-6xl gap-5 lg:grid-cols-[1fr_360px]">
        <section className="rounded-2xl border border-white/10 bg-[#1E293B]/70 p-6 backdrop-blur-xl">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-purple-500/20 p-3 text-purple-300">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-white">Learning Mode</h2>
              <p className="text-sm text-gray-400">Mason's formula explained from the active graph.</p>
            </div>
          </div>

          <div className="space-y-4">
            {lessons.map((lesson, index) => (
              <motion.article
                key={lesson.title}
                initial={{ opacity: 0, x: -14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.08 }}
                className="rounded-xl border border-white/10 bg-white/5 p-4"
              >
                <h3 className="text-white">{lesson.title}</h3>
                <p className="mt-2 text-sm text-gray-400">{lesson.body}</p>
                <p className="mt-3 rounded-lg bg-black/20 p-3 font-mono text-sm text-cyan-200">{lesson.detail}</p>
              </motion.article>
            ))}
          </div>
        </section>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-green-500/30 bg-green-500/10 p-5">
            <div className="mb-3 flex items-center gap-2 text-green-300">
              <Sigma className="h-5 w-5" />
              <h3>Formula</h3>
            </div>
            <p className="font-mono text-sm text-white">T = sum(Pk * Deltak) / Delta</p>
            <p className="mt-3 text-sm text-gray-300">Delta = {analysis.delta}</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#1E293B]/70 p-5">
            <h3 className="mb-3 text-white">Interactive Traversal</h3>
            <div className="space-y-2">
              {analysis.forwardPaths.map((path) => (
                <button
                  key={path.id}
                  onMouseEnter={() => onHighlight(path.edgeIds)}
                  onMouseLeave={() => onHighlight([])}
                  className="flex w-full items-center justify-between rounded-lg bg-white/5 px-3 py-2 text-left text-sm text-gray-300 hover:bg-blue-500/10"
                >
                  {path.id}
                  <ArrowRight className="h-4 w-4 text-blue-300" />
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
