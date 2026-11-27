import React, { useState, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Flame,
  CheckCircle2,
  TrendingUp,
  Sparkles,
  Plus,
  BookOpen,
  ListTodo,
  Clock,
  AlertCircle,
  Check,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Zap,
  Activity,
  BarChart3,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useHabits } from '../../context/HabitContext';
import { useTasks } from '../../context/TaskContext';
import { formatDateKey } from '../../utils/date';
import { TaskPriority } from '../../types';

interface CommandCenterHeroProps {
  onOpenNewHabit: () => void;
  onOpenNewTask?: () => void;
  onOpenDailyReview: () => void;
  weeklyConsistencyRate: number;
}

export const CommandCenterHero: React.FC<CommandCenterHeroProps> = ({
  onOpenNewHabit,
  onOpenNewTask,
  onOpenDailyReview,
  weeklyConsistencyRate,
}) => {
  const { userProfile, userSettings } = useAuth();
  const { habits, completions, dailyProgress, globalStreak } = useHabits();
  const { tasks, stats, toggleComplete, addTask } = useTasks();

  const [quickTaskTitle, setQuickTaskTitle] = useState('');
  const [isAddingTask, setIsAddingTask] = useState(false);
  const taskScrollRef = useRef<HTMLDivElement>(null);

  const todayKey = formatDateKey(new Date());

  // Dynamic greeting based on current local hour
  const currentHour = new Date().getHours();
  const greeting =
    currentHour < 12
      ? 'Good morning'
      : currentHour < 18
      ? 'Good afternoon'
      : 'Good evening';

  const displayName = userProfile?.displayName || userSettings?.displayName || 'Commander';

  // Filter due tasks: overdue, due today, or high/urgent pending
  const dueOrActionTasks = useMemo(() => {
    return tasks
      .filter((t) => {
        if (t.completed) return false;
        return (
          t.dueDate === todayKey ||
          (t.dueDate && t.dueDate < todayKey) ||
          t.priority === 'urgent' ||
          t.priority === 'high'
        );
      })
      .sort((a, b) => {
        const aOverdue = a.dueDate && a.dueDate < todayKey ? 1 : 0;
        const bOverdue = b.dueDate && b.dueDate < todayKey ? 1 : 0;
        if (aOverdue !== bOverdue) return bOverdue - aOverdue;

        const aToday = a.dueDate === todayKey ? 1 : 0;
        const bToday = b.dueDate === todayKey ? 1 : 0;
        if (aToday !== bToday) return bToday - aToday;

        const pWeight: Record<TaskPriority, number> = { urgent: 4, high: 3, medium: 2, low: 1 };
        return pWeight[b.priority] - pWeight[a.priority];
      });
  }, [tasks, todayKey]);

  // Combined motivational intelligence message
  const motivationalMessage = useMemo(() => {
    const habitsDone = dailyProgress.percentage === 100 && dailyProgress.totalScheduled > 0;
    const tasksDone = stats.dueToday === 0 && stats.overdue === 0 && stats.completed > 0;

    if (habitsDone && tasksDone) {
      return 'Dominant execution! All scheduled habits and due tasks completed for today.';
    }
    if (habitsDone && dueOrActionTasks.length > 0) {
      return `Habits fully completed! ${dueOrActionTasks.length} priority task${dueOrActionTasks.length === 1 ? '' : 's'} remaining for today.`;
    }
    if (stats.overdue > 0) {
      return `Attention required: You have ${stats.overdue} overdue task${stats.overdue === 1 ? '' : 's'} and ${stats.dueToday} task${stats.dueToday === 1 ? '' : 's'} due today.`;
    }
    if (dailyProgress.percentage >= 50) {
      return `Steady velocity: ${dailyProgress.percentage}% habits done, ${stats.completionRate}% tasks completed. Keep pushing!`;
    }
    return `Initialize momentum. You have ${dailyProgress.totalScheduled - dailyProgress.completedCount} habits and ${stats.dueToday} task${stats.dueToday === 1 ? '' : 's'} due today.`;
  }, [dailyProgress, stats, dueOrActionTasks]);

  // 7-day velocity data for sparkline graph
  const last7DaysVelocity = useMemo(() => {
    const days: { dayLabel: string; rate: number; isToday: boolean }[] = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const key = formatDateKey(d);
      const dayLabel = d.toLocaleDateString(undefined, { weekday: 'narrow' });
      const dayCompletions = completions.filter((c) => c.dateKey === key && c.status === 'completed').length;
      const scheduledCount = habits.filter((h) => !h.isArchived && !h.isPaused).length;
      const rate = scheduledCount > 0 ? Math.min(100, Math.round((dayCompletions / scheduledCount) * 100)) : 0;
      days.push({ dayLabel, rate, isToday: i === 0 });
    }
    return days;
  }, [completions, habits]);

  // Quick inline add task
  const handleQuickAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTaskTitle.trim() || isAddingTask) return;
    setIsAddingTask(true);
    try {
      await addTask({
        title: quickTaskTitle.trim(),
        dueDate: todayKey,
        priority: 'high',
        category: 'Projects',
      });
      setQuickTaskTitle('');
    } finally {
      setIsAddingTask(false);
    }
  };

  const scrollTasks = (direction: 'left' | 'right') => {
    if (taskScrollRef.current) {
      const offset = direction === 'left' ? -280 : 280;
      taskScrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  const priorityStyles: Record<TaskPriority, { color: string; label: string }> = {
    urgent: { color: 'text-rose-400 bg-rose-500/15 border-rose-500/40', label: 'URGENT' },
    high: { color: 'text-amber-400 bg-amber-500/15 border-amber-500/40', label: 'HIGH' },
    medium: { color: 'text-[#36C5F0] bg-[#36C5F0]/15 border-[#36C5F0]/40', label: 'MED' },
    low: { color: 'text-slate-400 bg-slate-800/40 border-slate-700/40', label: 'LOW' },
  };

  // Circular gauge SVG parameters for Habit Progress
  const habitRadius = 18;
  const habitCircumference = 2 * Math.PI * habitRadius;
  const habitOffset = habitCircumference - (dailyProgress.percentage / 100) * habitCircumference;

  // Circular gauge SVG parameters for Tasks Progress
  const taskRadius = 18;
  const taskCircumference = 2 * Math.PI * taskRadius;
  const taskOffset = taskCircumference - (stats.completionRate / 100) * taskCircumference;

  return (
    <div className="relative rounded-3xl bg-gradient-to-br from-[#101522] via-[#141B2B] to-[#080B12] border border-[var(--border-subtle)] p-4 sm:p-7 overflow-hidden shadow-2xl space-y-5 sm:space-y-6">
      {/* Futuristic ambient lighting accents */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-[#7C5CFC]/15 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 -ml-20 -mb-20 w-80 h-80 rounded-full bg-[#36C5F0]/10 blur-3xl pointer-events-none" />

      {/* TOP ROW: COMMAND BRIEFING & QUICK ACTIONS */}
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2 text-[11px] font-mono tracking-wider text-[#36C5F0]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>COMMAND STATION // EXECUTIVE TELEMETRY</span>
          </div>

          <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            {greeting}, <span className="bg-gradient-to-r from-white via-slate-100 to-[#36C5F0] bg-clip-text text-transparent">{displayName}</span>
          </h1>

          <p className="text-xs sm:text-sm text-[var(--text-secondary)] line-clamp-2">
            {motivationalMessage}
          </p>
        </div>

        {/* Quick Action Pill Controls */}
        <div className="flex items-center flex-wrap gap-2 shrink-0">
          <button
            onClick={onOpenNewHabit}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#7C5CFC] to-[#6848F2] text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-[#7C5CFC]/25 hover:brightness-110 active:scale-95 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Routine</span>
          </button>

          {onOpenNewTask && (
            <button
              onClick={onOpenNewTask}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#36C5F0] text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-[#36C5F0]/25 hover:brightness-110 active:scale-95 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Task</span>
            </button>
          )}

          <button
            onClick={onOpenDailyReview}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-xs font-medium flex items-center gap-1.5 hover:border-[#36C5F0]/40 transition"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#36C5F0]" />
            <span>Review</span>
          </button>
        </div>
      </div>

      {/* TELEMETRY DECK: COMPACT GRAPH & GAUGE HUD (4 HIGH-DENSITY CARDS) */}
      <div className="relative z-10 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        {/* CARD 1: HABITS PROGRESS WITH RADIAL CIRCULAR GAUGE */}
        <div className="p-3 sm:p-3.5 rounded-2xl bg-[#0B0F1A]/85 backdrop-blur-md border border-[var(--border-subtle)] flex flex-col justify-between hover:border-[#7C5CFC]/40 transition group min-w-0">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] sm:text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider flex items-center gap-1 truncate">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#35D49A] shrink-0" />
              <span className="truncate">Habits Engine</span>
            </span>
            <span className="text-[10px] font-mono font-bold text-[#35D49A] shrink-0">
              {dailyProgress.completedCount}/{dailyProgress.totalScheduled}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 my-2">
            <div className="min-w-0">
              <div className="text-xl sm:text-3xl font-black font-mono-num text-white">
                {dailyProgress.percentage}%
              </div>
              <span className="text-[10px] text-[var(--text-secondary)] block truncate">
                {dailyProgress.totalScheduled - dailyProgress.completedCount} routines left
              </span>
            </div>

            {/* Circular Donut Gauge */}
            <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
              <svg className="w-12 h-12 -rotate-90" viewBox="0 0 44 44">
                <circle
                  cx="22"
                  cy="22"
                  r={habitRadius}
                  className="stroke-slate-800"
                  strokeWidth="4"
                  fill="none"
                />
                <circle
                  cx="22"
                  cy="22"
                  r={habitRadius}
                  className="stroke-[#35D49A] transition-all duration-700 ease-out"
                  strokeWidth="4"
                  strokeDasharray={habitCircumference}
                  strokeDashoffset={habitOffset}
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center text-[10px] font-mono font-bold text-white">
                {dailyProgress.percentage}%
              </div>
            </div>
          </div>

          {/* Micro Progress Bar */}
          <div className="w-full h-1.5 rounded-full bg-slate-800/80 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#7C5CFC] to-[#35D49A] rounded-full transition-all duration-500"
              style={{ width: `${dailyProgress.percentage}%` }}
            />
          </div>
        </div>

        {/* CARD 2: TASKS PROGRESS WITH DUAL DONUT & EXECUTION METRICS */}
        <div className="p-3 sm:p-3.5 rounded-2xl bg-[#0B0F1A]/85 backdrop-blur-md border border-[var(--border-subtle)] flex flex-col justify-between hover:border-[#36C5F0]/40 transition group min-w-0">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] sm:text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider flex items-center gap-1 truncate">
              <ListTodo className="w-3.5 h-3.5 text-[#36C5F0] shrink-0" />
              <span className="truncate">Tasks Velocity</span>
            </span>
            <span className="text-[10px] font-mono font-bold text-[#36C5F0] shrink-0">
              {stats.completed}/{stats.total}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 my-2">
            <div className="min-w-0">
              <div className="text-xl sm:text-3xl font-black font-mono-num text-white">
                {stats.completionRate}%
              </div>
              <span className="text-[10px] text-[var(--text-secondary)] block truncate">
                {stats.pending} pending
              </span>
            </div>

            {/* Circular Donut Gauge for Tasks */}
            <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
              <svg className="w-12 h-12 -rotate-90" viewBox="0 0 44 44">
                <circle
                  cx="22"
                  cy="22"
                  r={taskRadius}
                  className="stroke-slate-800"
                  strokeWidth="4"
                  fill="none"
                />
                <circle
                  cx="22"
                  cy="22"
                  r={taskRadius}
                  className="stroke-[#36C5F0] transition-all duration-700 ease-out"
                  strokeWidth="4"
                  strokeDasharray={taskCircumference}
                  strokeDashoffset={taskOffset}
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center text-[10px] font-mono font-bold text-white">
                {stats.completionRate}%
              </div>
            </div>
          </div>

          {/* Micro Progress Bar */}
          <div className="w-full h-1.5 rounded-full bg-slate-800/80 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#0284C7] to-[#36C5F0] rounded-full transition-all duration-500"
              style={{ width: `${stats.completionRate}%` }}
            />
          </div>
        </div>

        {/* CARD 3: DUE TASKS RADAR WITH TACTICAL HORIZON GRAPH */}
        <div className="p-3 sm:p-3.5 rounded-2xl bg-[#0B0F1A]/85 backdrop-blur-md border border-[var(--border-subtle)] flex flex-col justify-between hover:border-[#FFB454]/40 transition group min-w-0">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] sm:text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider flex items-center gap-1 truncate">
              <Clock className="w-3.5 h-3.5 text-[#FFB454] shrink-0" />
              <span className="truncate">Due Radar</span>
            </span>
            {stats.overdue > 0 && (
              <span className="px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-400 font-bold text-[9px] animate-pulse shrink-0">
                {stats.overdue} LATE
              </span>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 my-2">
            <div className="min-w-0">
              <div className="flex items-baseline gap-1">
                <span className={`text-xl sm:text-3xl font-black font-mono-num ${stats.overdue > 0 ? 'text-rose-400' : stats.dueToday > 0 ? 'text-[#FFB454]' : 'text-slate-300'}`}>
                  {stats.dueToday}
                </span>
                <span className="text-[10px] sm:text-[11px] text-[var(--text-secondary)] font-medium truncate">due</span>
              </div>
              <span className="text-[10px] text-[var(--text-secondary)] block truncate">
                {stats.urgentOrHigh} priority
              </span>
            </div>

            {/* Tactical Horizon 3-Column Mini Bar Graph */}
            <div className="flex items-end gap-1 sm:gap-1.5 h-9 px-1.5 sm:px-2 py-1 bg-slate-900/80 rounded-xl border border-slate-800/80 shrink-0">
              {/* Overdue Bar */}
              <div className="flex flex-col items-center gap-0.5">
                <div
                  className="w-2 rounded-t bg-rose-500 transition-all duration-500"
                  style={{ height: `${Math.min(24, Math.max(4, stats.overdue * 7))}px` }}
                  title={`${stats.overdue} Overdue`}
                />
                <span className="text-[8px] font-mono text-rose-400">O</span>
              </div>
              {/* Due Today Bar */}
              <div className="flex flex-col items-center gap-0.5">
                <div
                  className="w-2 rounded-t bg-[#FFB454] transition-all duration-500"
                  style={{ height: `${Math.min(24, Math.max(4, stats.dueToday * 6))}px` }}
                  title={`${stats.dueToday} Due Today`}
                />
                <span className="text-[8px] font-mono text-[#FFB454]">T</span>
              </div>
              {/* Total Pending Bar */}
              <div className="flex flex-col items-center gap-0.5">
                <div
                  className="w-2 rounded-t bg-[#36C5F0] transition-all duration-500"
                  style={{ height: `${Math.min(24, Math.max(4, stats.pending * 3))}px` }}
                  title={`${stats.pending} Pending`}
                />
                <span className="text-[8px] font-mono text-[#36C5F0]">P</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] text-slate-400 pt-0.5 border-t border-slate-800/60 font-mono">
            <span>Overdue: <strong className={stats.overdue > 0 ? 'text-rose-400' : 'text-slate-300'}>{stats.overdue}</strong></span>
            <span>Today: <strong className="text-[#FFB454]">{stats.dueToday}</strong></span>
            <span>Total: <strong className="text-white">{stats.total}</strong></span>
          </div>
        </div>

        {/* CARD 4: MOMENTUM WITH 7-DAY CONSISTENCY SPARKLINE GRAPH */}
        <div className="p-3 sm:p-3.5 rounded-2xl bg-[#0B0F1A]/85 backdrop-blur-md border border-[var(--border-subtle)] flex flex-col justify-between hover:border-[#7C5CFC]/40 transition group min-w-0">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] sm:text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider flex items-center gap-1 truncate">
              <Flame className="w-3.5 h-3.5 text-[#FFB454] shrink-0" />
              <span className="truncate">Velocity</span>
            </span>
            <span className="text-[10px] font-mono font-bold text-[#7C5CFC] shrink-0">
              {weeklyConsistencyRate}% 7d
            </span>
          </div>

          <div className="flex items-center justify-between gap-1.5 sm:gap-2 my-1.5">
            <div className="min-w-0">
              <div className="flex items-baseline gap-1">
                <span className="text-xl sm:text-3xl font-black font-mono-num text-[#FFB454]">
                  {globalStreak.currentStreak}
                </span>
                <span className="text-[11px] sm:text-xs text-[var(--text-secondary)]">d</span>
              </div>
              <span className="text-[10px] text-[var(--text-secondary)] block truncate">
                Best: {globalStreak.bestStreak}d
              </span>
            </div>

            {/* 7-Day Sparkline Bar Chart */}
            <div className="flex items-end gap-0.5 sm:gap-1 h-9 px-1.5 py-1 bg-slate-900/80 rounded-xl border border-slate-800/80 shrink-0">
              {last7DaysVelocity.map((day, idx) => (
                <div key={idx} className="flex flex-col items-center gap-0.5">
                  <div
                    className={`w-1.5 rounded-t transition-all duration-500 ${
                      day.isToday
                        ? 'bg-gradient-to-t from-[#7C5CFC] to-[#36C5F0]'
                        : day.rate > 0
                        ? 'bg-[#35D49A]/80'
                        : 'bg-slate-700/50'
                    }`}
                    style={{ height: `${Math.max(4, Math.round((day.rate / 100) * 24))}px` }}
                    title={`${day.dayLabel}: ${day.rate}%`}
                  />
                  <span className={`text-[7px] font-mono ${day.isToday ? 'text-[#36C5F0] font-bold' : 'text-slate-500'}`}>
                    {day.dayLabel}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] text-slate-400 pt-0.5 border-t border-slate-800/60 font-mono">
            <span>Weekly Consistency</span>
            <span className="text-white font-bold">{weeklyConsistencyRate}%</span>
          </div>
        </div>
      </div>

      {/* BOTTOM SECTION: HORIZONTAL SCROLLABLE DUE TASKS LINE (RESPONSIVE PHONE & DESKTOP) */}
      <div className="relative z-10 pt-4 border-t border-[var(--border-subtle)]/80 space-y-3">
        {/* Header row with Title, Summary count, Quick-Add input, Scroll arrows, and All Tasks link */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-[#36C5F0]/15 flex items-center justify-center text-[#36C5F0] shrink-0">
              <Zap className="w-3.5 h-3.5" />
            </div>
            <div>
              <h2 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2">
                <span>Due Tasks & Action Protocols</span>
                <span className="px-2 py-0.5 rounded-full bg-[#7C5CFC]/20 text-[#36C5F0] text-[10px] font-mono normal-case">
                  {dueOrActionTasks.length} active
                </span>
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            {/* Quick-add task input */}
            <form onSubmit={handleQuickAddTask} className="flex items-center gap-1.5 flex-1 sm:flex-initial">
              <input
                type="text"
                value={quickTaskTitle}
                onChange={(e) => setQuickTaskTitle(e.target.value)}
                placeholder="Quick-add task due today..."
                className="px-2.5 py-1.5 rounded-xl bg-slate-900/90 border border-slate-700/70 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#36C5F0] transition w-full sm:w-56"
              />
              <button
                type="submit"
                disabled={!quickTaskTitle.trim() || isAddingTask}
                className="p-1.5 rounded-xl bg-[#36C5F0]/20 text-[#36C5F0] hover:bg-[#36C5F0]/30 border border-[#36C5F0]/30 transition disabled:opacity-40 shrink-0"
                title="Add task"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </form>

            {/* Scroll Navigation Arrows (Desktop / Tablet) */}
            {dueOrActionTasks.length > 2 && (
              <div className="hidden sm:flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => scrollTasks('left')}
                  className="p-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 text-slate-400 hover:text-white transition"
                  title="Scroll left"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollTasks('right')}
                  className="p-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 text-slate-400 hover:text-white transition"
                  title="Scroll right"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <Link
              to="/tasks"
              className="text-[11px] text-[#36C5F0] hover:underline flex items-center gap-1 shrink-0 font-semibold px-1"
            >
              <span>All Tasks</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* SINGLE HORIZONTAL SCROLLABLE LINE FOR DUE TASKS */}
        {dueOrActionTasks.length === 0 ? (
          <div className="p-3.5 rounded-2xl bg-slate-900/40 border border-slate-800/60 flex items-center justify-between text-xs text-[#98A2B8]">
            <div className="flex items-center gap-2 text-emerald-400">
              <Check className="w-4 h-4 shrink-0" />
              <span className="font-semibold text-white">
                All due tasks and priority action items are cleared for today!
              </span>
            </div>
            {onOpenNewTask && (
              <button
                onClick={onOpenNewTask}
                className="text-xs text-[#36C5F0] hover:underline font-semibold"
              >
                + Create new task
              </button>
            )}
          </div>
        ) : (
          <div className="relative">
            {/* Horizontal Scroll Track */}
            <div
              ref={taskScrollRef}
              className="flex flex-nowrap items-stretch gap-3 overflow-x-auto pb-2 pt-1 scroll-smooth snap-x snap-mandatory overscroll-x-contain [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {dueOrActionTasks.map((task) => {
                const isOverdue = task.dueDate && task.dueDate < todayKey;
                const isDueToday = task.dueDate === todayKey;

                return (
                  <div
                    key={task.id}
                    className={`snap-start shrink-0 w-[240px] sm:w-[290px] p-3 rounded-2xl border transition-all duration-200 group flex items-start gap-2.5 ${
                      isOverdue
                        ? 'bg-rose-950/25 border-rose-500/40 hover:border-rose-400 shadow-lg shadow-rose-950/20'
                        : isDueToday
                        ? 'bg-[#0E1424]/90 border-amber-500/30 hover:border-amber-400 shadow-lg shadow-black/20'
                        : 'bg-[#0E1322]/90 border-slate-800/80 hover:border-[#7C5CFC]/50 shadow-lg shadow-black/20'
                    }`}
                  >
                    {/* 1-Click Complete Toggle Checkbox */}
                    <button
                      onClick={() => toggleComplete(task.id)}
                      className="mt-0.5 w-5 h-5 rounded-lg border border-slate-700 bg-slate-900/90 hover:border-[#35D49A] hover:bg-[#35D49A]/20 text-transparent hover:text-[#35D49A] flex items-center justify-center transition shrink-0 active:scale-90"
                      title="Mark task complete"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>

                    <div className="min-w-0 flex-1 space-y-1">
                      {/* Priority and Status Badges */}
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {isOverdue && (
                          <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 uppercase animate-pulse">
                            Overdue
                          </span>
                        )}
                        {isDueToday && !isOverdue && (
                          <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 uppercase">
                            Due Today
                          </span>
                        )}
                        <span
                          className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase border ${
                            priorityStyles[task.priority].color
                          }`}
                        >
                          {priorityStyles[task.priority].label}
                        </span>
                        {task.category && (
                          <span className="text-[10px] text-slate-400 truncate max-w-[80px]">
                            {task.category}
                          </span>
                        )}
                      </div>

                      {/* Task Title */}
                      <p className="text-xs font-semibold text-[var(--text-primary)] truncate group-hover:text-white transition">
                        {task.title}
                      </p>

                      {/* Due Time or Subtasks Progress */}
                      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-0.5">
                        {task.dueTime ? (
                          <div className="flex items-center gap-1 text-[#FFB454]">
                            <Clock className="w-3 h-3" />
                            <span>{task.dueTime}</span>
                          </div>
                        ) : task.dueDate ? (
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            <span>{task.dueDate}</span>
                          </div>
                        ) : (
                          <span className="text-slate-500">No time set</span>
                        )}

                        {task.subtasks && task.subtasks.length > 0 && (
                          <span className="font-mono text-[9px] text-[#36C5F0]">
                            {task.subtasks.filter((s) => s.completed).length}/{task.subtasks.length} subtasks
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Mobile swipe hint */}
            <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 px-1 sm:hidden">
              <span>Swipe left/right to view due tasks →</span>
              <span>{dueOrActionTasks.length} items</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
