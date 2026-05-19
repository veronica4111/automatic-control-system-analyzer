import { BookOpen, GitBranch, Play, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import type { GraphTemplate } from '../../types/api';

interface DashboardProps {
  templates: GraphTemplate[];
  onOpenWorkspace: () => void;
  onLoadTemplate: (templateId: string) => void;
}

export function Dashboard({ templates, onOpenWorkspace, onLoadTemplate }: DashboardProps) {
  const featureCards = [
    { title: 'Real-time Mason Analysis', icon: GitBranch, copy: 'Forward paths, loop gains, non-touching loops, determinants, and final transfer function.' },
    { title: 'Smart Validation', icon: Sparkles, copy: 'Disconnected nodes, missing signals, and graph quality suggestions appear as you work.' },
    { title: 'Learning Mode', icon: BookOpen, copy: 'Step through the formula with the exact graph currently on the canvas.' },
  ];

  return (
    <div className="flex-1 overflow-y-auto bg-[#0F172A] p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-white/10 bg-[#1E293B]/70 p-6 backdrop-blur-xl"
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="mb-2 text-sm uppercase tracking-[0.18em] text-cyan-300">AutoControl Studio</p>
              <h2 className="max-w-3xl text-3xl font-semibold text-white">Design, analyze, and teach signal flow graphs in one interactive workspace.</h2>
              <p className="mt-3 max-w-2xl text-sm text-gray-400">
                Start from a template, build your own graph, then watch Mason's formula update while paths and loops light up.
              </p>
            </div>
            <button
              onClick={onOpenWorkspace}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 px-5 py-3 text-white shadow-lg shadow-blue-500/20 transition hover:from-blue-600 hover:to-purple-700"
            >
              <Play className="h-4 w-4" />
              Open Workspace
            </button>
          </div>
        </motion.section>

        <div className="grid gap-4 md:grid-cols-3">
          {featureCards.map(({ title, icon: Icon, copy }, index) => (
            <motion.div
              key={String(title)}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
              className="rounded-xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl"
            >
              <div className="mb-4 inline-flex rounded-lg bg-blue-500/15 p-2 text-blue-300">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-white">{title}</h3>
              <p className="mt-2 text-sm text-gray-400">{copy}</p>
            </motion.div>
          ))}
        </div>

        <section className="rounded-2xl border border-white/10 bg-[#1E293B]/60 p-5 backdrop-blur-xl">
          <h3 className="mb-4 text-white">Quick Start Templates</h3>
          <div className="grid gap-3 md:grid-cols-2">
            {templates.map((template) => (
              <button
                key={template.id}
                onClick={() => onLoadTemplate(template.id)}
                className="rounded-xl border border-white/10 bg-white/5 p-4 text-left transition hover:border-cyan-400/40 hover:bg-cyan-500/10"
              >
                <p className="font-semibold text-white">{template.name}</p>
                <p className="mt-1 text-sm text-gray-400">
                  {template.graph.nodes.length} nodes, {template.graph.edges.length} edges
                </p>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
