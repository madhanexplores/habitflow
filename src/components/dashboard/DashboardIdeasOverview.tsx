import React from 'react';
import { Link } from 'react-router-dom';
import {
  Lightbulb,
  Clock,
  PlayCircle,
  CheckCircle2,
  Plus,
  ArrowRight,
  BookOpen,
  Sparkles,
} from 'lucide-react';
import { useIdeas } from '../../context/IdeaContext';

interface DashboardIdeasOverviewProps {
  onOpenNewHabit: () => void;
  onOpenNewIdea: () => void;
  onOpenDailyNote: () => void;
}

export const DashboardIdeasOverview: React.FC<DashboardIdeasOverviewProps> = ({
  onOpenNewHabit,
  onOpenNewIdea,
  onOpenDailyNote,
}) => {
  const { stats, ideas } = useIdeas();

  return (
    <div className="rounded-3xl bg-gradient-to-br from-[#101522] via-[#141B2B] to-[#0A0D17] border border-[var(--border-subtle)] p-6 space-y-5 shadow-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#7C5CFC] to-[#36C5F0] p-0.5 shadow-md shadow-[#7C5CFC]/20">
            <div className="w-full h-full bg-[#080B12] rounded-[10px] flex items-center justify-center">
              <Lightbulb className="w-4 h-4 text-[#36C5F0]" />
            </div>
          </div>
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide">
              Ideas Management & Content Lab
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Digital notebook, production pipeline & weekly output
            </p>
          </div>
        </div>

        <Link
          to="/ideas"
          className="text-xs font-semibold text-[#36C5F0] hover:text-[#7C5CFC] flex items-center gap-1 transition"
        >
          <span>Open Ideas Notebook</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Ideas Overview Metrics (4 Columns) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Total Ideas */}
        <div className="p-3.5 rounded-2xl bg-[#0B0F1A]/80 border border-slate-800/80 space-y-1">
          <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
            <Lightbulb className="w-3.5 h-3.5 text-[#36C5F0]" />
            Total Ideas
          </span>
          <div className="text-2xl font-black font-mono-num text-white">
            {stats.total}
          </div>
          <span className="text-[10px] text-slate-500 font-mono block">
            in digital notebook
          </span>
        </div>

        {/* Waiting to Process */}
        <div className="p-3.5 rounded-2xl bg-[#0B0F1A]/80 border border-slate-800/80 space-y-1">
          <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            Waiting to Process
          </span>
          <div className="text-2xl font-black font-mono-num text-amber-400">
            {stats.toProcess + stats.inbox}
          </div>
          <span className="text-[10px] text-slate-500 font-mono block">
            {stats.inbox} inbox · {stats.toProcess} planned
          </span>
        </div>

        {/* In Progress */}
        <div className="p-3.5 rounded-2xl bg-[#0B0F1A]/80 border border-slate-800/80 space-y-1">
          <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
            <PlayCircle className="w-3.5 h-3.5 text-[#7C5CFC]" />
            In Progress
          </span>
          <div className="text-2xl font-black font-mono-num text-[#7C5CFC]">
            {stats.inProgress}
          </div>
          <span className="text-[10px] text-slate-500 font-mono block">
            actively in production
          </span>
        </div>

        {/* Completed this week */}
        <div className="p-3.5 rounded-2xl bg-[#0B0F1A]/80 border border-slate-800/80 space-y-1">
          <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#35D49A]" />
            Completed This Week
          </span>
          <div className="text-2xl font-black font-mono-num text-[#35D49A]">
            {stats.completedThisWeek}
          </div>
          <span className="text-[10px] text-slate-500 font-mono block">
            {stats.completed} all-time
          </span>
        </div>
      </div>

      {/* Quick Actions Strip */}
      <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between flex-wrap gap-2">
        <span className="text-[11px] font-mono text-slate-400">
          Executive Quick Actions:
        </span>

        <div className="flex items-center flex-wrap gap-2">
          <button
            onClick={onOpenNewHabit}
            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-xs font-semibold text-white flex items-center gap-1.5 transition"
          >
            <Plus className="w-3.5 h-3.5 text-[#7C5CFC]" />
            <span>Add New Habit</span>
          </button>

          <button
            onClick={onOpenNewIdea}
            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-xs font-semibold text-white flex items-center gap-1.5 transition"
          >
            <Plus className="w-3.5 h-3.5 text-[#36C5F0]" />
            <span>Add New Idea</span>
          </button>

          <button
            onClick={onOpenDailyNote}
            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-xs font-semibold text-white flex items-center gap-1.5 transition"
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-400" />
            <span>Write Daily Note</span>
          </button>

          <Link
            to="/ideas?view=report"
            className="px-3 py-1.5 rounded-xl bg-[#35D49A]/15 hover:bg-[#35D49A]/25 border border-[#35D49A]/30 text-xs font-semibold text-[#35D49A] flex items-center gap-1.5 transition"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Review Completed Ideas</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
