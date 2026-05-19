import { AlertTriangle, GitBranch, GitMerge, Gauge, LayoutTemplate, Plus, Redo2, Save, Shuffle, Trash2, Undo2, Play } from 'lucide-react';
import type { EditorMode } from '../graph/GraphCanvas';
import type { GraphTemplate } from '../../types/api';
import type { GraphIssue } from '../../types/graph';

interface SidebarProps {
  mode: EditorMode;
  issues: GraphIssue[];
  templates: GraphTemplate[];
  canUndo: boolean;
  canRedo: boolean;
  isBusy?: boolean;
  onAddNode: () => void;
  onAddEdge: () => void;
  onAddGain: () => void;
  onAddSummingJunction: () => void;
  onAutoArrange: () => void;
  onLoadTemplate: (templateId: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  onClearCanvas: () => void;
  onAnalyze: () => void;
  onSave: () => void;
}

export function Sidebar({
  mode,
  issues,
  templates,
  canUndo,
  canRedo,
  isBusy = false,
  onAddNode,
  onAddEdge,
  onAddGain,
  onAddSummingJunction,
  onAutoArrange,
  onLoadTemplate,
  onUndo,
  onRedo,
  onClearCanvas,
  onAnalyze,
  onSave,
}: SidebarProps) {
  const tools = [
    {
      icon: Plus,
      label: 'Add Node',
      onClick: onAddNode,
      gradient: 'from-blue-500/20 to-blue-600/20',
      hoverGradient: 'group-hover:from-blue-500/30 group-hover:to-blue-600/30',
      border: 'hover:border-blue-500/50',
    },
    {
      icon: GitBranch,
      label: 'Add Edge',
      onClick: onAddEdge,
      gradient: 'from-cyan-500/20 to-cyan-600/20',
      hoverGradient: 'group-hover:from-cyan-500/30 group-hover:to-cyan-600/30',
      border: 'hover:border-cyan-500/50',
    },
    {
      icon: Gauge,
      label: 'Add Gain',
      onClick: onAddGain,
      gradient: 'from-purple-500/20 to-purple-600/20',
      hoverGradient: 'group-hover:from-purple-500/30 group-hover:to-purple-600/30',
      border: 'hover:border-purple-500/50',
    },
    {
      icon: GitMerge,
      label: 'Summing Junction',
      onClick: onAddSummingJunction,
      gradient: 'from-indigo-500/20 to-indigo-600/20',
      hoverGradient: 'group-hover:from-indigo-500/30 group-hover:to-indigo-600/30',
      border: 'hover:border-indigo-500/50',
    },
  ];

  return (
    <div className="w-64 border-r border-white/10 bg-[#0F172A]/50 backdrop-blur-xl p-4 flex flex-col gap-4">
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-gray-400 text-sm uppercase tracking-wider">Tools</h2>
          <span className="px-2 py-1 rounded-md bg-white/5 border border-white/10 text-[11px] text-gray-300">
            {mode === 'edge' ? 'Edge mode' : 'Select mode'}
          </span>
        </div>
        <div className="space-y-2">
          {tools.map((tool, index) => {
            const Icon = tool.icon;
            return (
              <button
                key={index}
                onClick={tool.onClick}
                disabled={isBusy}
                className={`w-full px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 ${tool.border} text-white flex items-center gap-3 transition-all duration-200 group`}
              >
                <div className={`p-2 rounded-lg bg-gradient-to-br ${tool.gradient} ${tool.hoverGradient} transition-all`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-sm">{tool.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h2 className="text-gray-400 text-sm uppercase tracking-wider mb-3">Smart Actions</h2>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onUndo}
            disabled={!canUndo}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Undo2 className="mr-2 inline h-4 w-4" />
            Undo
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Redo2 className="mr-2 inline h-4 w-4" />
            Redo
          </button>
          <button
            onClick={onAutoArrange}
            disabled={isBusy}
            className="col-span-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-sm text-cyan-100 transition hover:bg-cyan-500/20"
          >
            <Shuffle className="mr-2 inline h-4 w-4" />
            Auto-arrange
          </button>
          <button
            onClick={onClearCanvas}
            disabled={isBusy}
            className="col-span-2 rounded-2xl border border-red-400/20 bg-gradient-to-r from-red-500/10 via-transparent to-red-500/10 px-3 py-2 text-sm font-semibold text-red-100 transition duration-200 hover:-translate-y-0.5 hover:border-red-300/50 hover:bg-red-500/20 hover:shadow-[0_12px_30px_-18px_rgba(248,113,113,0.9)] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 className="mr-2 inline h-4 w-4" />
            Clear Canvas
          </button>
        </div>
      </div>

      <div>
        <h2 className="text-gray-400 text-sm uppercase tracking-wider mb-3">Templates</h2>
        <div className="space-y-2">
          {templates.map((template) => (
            <button
              key={template.id}
              onClick={() => onLoadTemplate(template.id)}
              disabled={isBusy}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-left text-sm text-white transition hover:border-purple-400/40 hover:bg-purple-500/10"
            >
              <LayoutTemplate className="mr-2 inline h-4 w-4 text-purple-300" />
              {template.name}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-white/5 p-3">
        <div className="mb-2 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-300" />
          <h3 className="text-sm font-semibold text-white">System Checks</h3>
        </div>
        <div className="max-h-32 space-y-2 overflow-y-auto">
          {issues.length === 0 && <p className="text-xs text-green-300">No issues detected.</p>}
          {issues.slice(0, 4).map((issue) => (
            <p key={issue.id} className="text-xs text-gray-300">
              <span className={issue.severity === 'error' ? 'text-red-300' : issue.severity === 'warning' ? 'text-amber-300' : 'text-cyan-300'}>
                {issue.severity}
              </span>
              : {issue.message}
            </p>
          ))}
        </div>
      </div>

      <div className="flex-1" />

      <div className="space-y-2">
        <button
          onClick={onAnalyze}
          disabled={isBusy}
          className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white flex items-center justify-center gap-2 transition-all duration-200 shadow-lg shadow-blue-500/20"
        >
          <Play className="w-4 h-4" />
          Analyze System
        </button>

        <button
          onClick={onSave}
          className="w-full px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-green-500/50 text-white flex items-center justify-center gap-2 transition-all duration-200"
        >
          <Save className="w-4 h-4" />
          Save Project
        </button>
      </div>
    </div>
  );
}
