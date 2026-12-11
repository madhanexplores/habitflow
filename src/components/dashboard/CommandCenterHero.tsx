import React, { useState, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Flame,
  CheckCircle2,
  Sparkles,
  Plus,
  BookOpen,
  ListTodo,
  Clock,
  Check,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Zap,
  Shield,
  Pin,
  X,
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

function getGoalGradientColor(pct: number): string {
  if (pct >= 100) return '#35D49A';
  if (pct >= 70) return '#FFB454';
  if (pct >= 35) return '#36C5F0';
  return '#7C5CFC';
}

export const CommandCenterHero: React.FC<CommandCenterHeroProps> = ({
  onOpenNewHabit,
  onOpenNewTask,
  onOpenDailyReview,
  weeklyConsistencyRate,
}) => {
  const { userProfile, userSettings, toggleNonNegotiable } = useAuth();
  const { habits, completions, dailyProgress, globalStreak, toggleCompletion } = useHabits();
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

  // Active Non-Negotiables pinned for today
  const activeNonNegotiables = useMemo(() => {
    const saved = userSettings?.nonNegotiables;
    if (!saved || saved.dateKey !== todayKey) {
      return { habitIds: [] as string[], taskIds: [] as string[] };
    }
    return {
      habitIds: saved.habitIds || [],
      taskIds: saved.taskIds || [],
    };
  }, [userSettings?.nonNegotiables, todayKey]);

  const pinnedHabits = useMemo(
    () =>
      activeNonNegotiables.habitIds
        .map((id) => habits.find((h) => h.id === id && !h.isArchived))
        .filter((h): h is NonNullable<typeof h> => Boolean(h)),
    [activeNonNegotiables.habitIds, habits]
  );

  const pinnedTasks = useMemo(
    () =>
      activeNonNegotiables.taskIds
        .map((id) => tasks.find((t) => t.id === id))
        .filter((t): t is NonNullable<typeof t> => Boolean(t)),
    [activeNonNegotiables.taskIds, tasks]
  );

  const totalPinnedCount = pinnedHabits.length + pinnedTasks.length;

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
        const aPinned = activeNonNegotiables.taskIds.includes(a.id) ? 1 : 0;
        const bPinned = activeNonNegotiables.taskIds.includes(b.id) ? 1 : 0;
        if (aPinned !== bPinned) return bPinned - aPinned;

        const aOverdue = a.dueDate && a.dueDate < todayKey ? 1 : 0;
        const bOverdue = b.dueDate && b.dueDate < todayKey ? 1 : 0;
        if (aOverdue !== bOverdue) return bOverdue - aOverdue;

        const aToday = a.dueDate === todayKey ? 1 : 0;
        const bToday = b.dueDate === todayKey ? 1 : 0;
        if (aToday !== bToday) return bToday - aToday;

        const pWeight: Record<TaskPriority, number> = { urgent: 4, high: 3, medium: 2, low: 1 };
        return pWeight[b.priority] - pWeight[a.priority];
      });
  }, [tasks, todayKey, activeNonNegotiables.taskIds]);

  const openHabitsRemaining = Math.max(0, dailyProgress.totalScheduled - dailyProgress.completedCount);
  const openTasksRemaining = dueOrActionTasks.length;
  const totalOpenLoops = openHabitsRemaining + openTasksRemaining;

  // Zeigarnik Open Loops Headline
  const openLoopsHeadline = useMemo(() => {
    if (dailyProgress.totalScheduled === 0 && stats.total === 0) {
      return 'Add your first routine or task to open today’s execution loop.';
    }
    if (totalOpenLoops === 0) {
      return "Today's loop is closed — every scheduled routine and priority task is complete.";
    }
    const parts: string[] = [];
    if (openHabitsRemaining > 0) {
      parts.push(`${openHabitsRemaining} ${openHabitsRemaining === 1 ? 'routine' : 'routines'}`);
    }
    if (openTasksRemaining > 0) {
      parts.push(`${openTasksRemaining} priority ${openTasksRemaining === 1 ? 'task' : 'tasks'}`);
    }
    return `${parts.join(' & ')} left to close today's loop`;
  }, [dailyProgress.totalScheduled, stats.total, totalOpenLoops, openHabitsRemaining, openTasksRemaining]);

  // Loss-aversion Streak Protection Message
  const streakProtectionCue = useMemo(() => {
    if (globalStreak.currentStreak > 0) {
      if (openHabitsRemaining > 0) {
        return `Protect your ${globalStreak.currentStreak}-day streak — complete today's remaining protocols`;
      }
      return `${globalStreak.currentStreak}-day streak protected for today`;
    }
    if (totalOpenLoops > 0) {
      return 'Build Day 1 today — close today’s remaining loops to start a streak';
    }
    return 'Day 1 complete — keep showing up tomorrow';
  }, [globalStreak.currentStreak, openHabitsRemaining, totalOpenLoops]);

  // Goal-Gradient proximity cues
  const habitProximityCue = useMemo(() => {
    if (dailyProgress.totalScheduled === 0) return 'Add a routine to begin';
    if (dailyProgress.percentage === 100) return '100% done — loop closed';
    if (openHabitsRemaining === 1) return '1 routine left to reach 100%';
    if (dailyProgress.percentage < 50) {
      return `Only ${dailyProgress.percentage}% done — 1 win builds momentum`;
    }
    return `${openHabitsRemaining} routines left to hit 100%`;
  }, [dailyProgress.totalScheduled, dailyProgress.percentage, openHabitsRemaining]);

  const taskProximityCue = useMemo(() => {
    if (stats.total === 0) return 'No tasks logged yet';
    if (stats.completionRate === 100) return '100% done — board cleared';
    if (stats.pending === 1) return '1 task left to reach 100%';
    if (stats.completionRate < 40) {
      return `Only ${stats.completionRate}% done — complete 1 quick win`;
    }
    return `${stats.pending} left to reach 100%`;
  }, [stats.total, stats.completionRate, stats.pending]);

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
    urgent: { color: 'text-[var(--accent-danger-text)] bg-rose-500/15 border-rose-500/35', label: 'URGENT' },
    high: { color: 'text-[var(--accent-warning-text)] bg-amber-500/15 border-amber-500/35', label: 'HIGH' },
    medium: { color: 'text-[var(--accent-cyan-text)] bg-[#36C5F0]/15 border-[#36C5F0]/35', label: 'MED' },
    low: { color: 'text-[var(--text-secondary)] bg-[var(--bg-surface-muted)] border-[var(--border-subtle)]', label: 'LOW' },
  };

  // Goal-Gradient ring stroke parameters
  const habitRadius = 18;
  const habitCircumference = 2 * Math.PI * habitRadius;
  const habitOffset = habitCircumference - (dailyProgress.percentage / 100) * habitCircumference;
  const habitRingColor = getGoalGradientColor(dailyProgress.percentage);

  const taskRadius = 18;
  const taskCircumference = 2 * Math.PI * taskRadius;
  const taskOffset = taskCircumference - (stats.completionRate / 100) * taskCircumference;
  const taskRingColor = getGoalGradientColor(stats.completionRate);

  return (
    <div
      className="relative rounded-3xl border border-[var(--border-subtle)] p-4 sm:p-6 lg:p-7 overflow-hidden space-y-5"
      style={{
        background: 'var(--hero-bg)',
        boxShadow: 'var(--shadow-hero)',
      }}
    >
      {/* Theme-aware ambient lighting accents */}
      <div
        className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full blur-3xl pointer-events-none"
        style={{ backgroundColor: 'var(--hero-glow-1)' }}
      />
      <div
        className="absolute bottom-0 left-1/3 -ml-20 -mb-20 w-80 h-80 rounded-full blur-3xl pointer-events-none"
        style={{ backgroundColor: 'var(--hero-glow-2)' }}
      />

      {/* 1. TOP EXECUTIVE SUMMARY: GREETING + QUICK ACTIONS + ZEIGARNIK OPEN LOOPS & STREAK PROTECTION */}
      <div className="relative z-10 space-y-4">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2 text-[11px] font-mono tracking-wider text-[var(--accent-cyan-text)] uppercase">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>Command Station · Daily Closure</span>
            </div>

            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-[var(--text-primary)] leading-tight">
              {greeting},{' '}
              <span className="text-[var(--accent-primary-text)] whitespace-nowrap">
                {displayName}
              </span>
            </h1>
          </div>

          {/* Quick Action Controls */}
          <div className="flex items-center flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenNewHabit}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#7C5CFC] to-[#6848F2] text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-[#7C5CFC]/25 hover:brightness-110 active:scale-95 transition whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Routine</span>
            </button>

            {onOpenNewTask && (
              <button
                type="button"
                onClick={onOpenNewTask}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#36C5F0] text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-[#36C5F0]/20 hover:brightness-110 active:scale-95 transition whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Task</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenDailyReview}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-xs font-medium flex items-center gap-1.5 hover:border-[#36C5F0]/45 transition whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5 text-[var(--accent-cyan-text)]" />
              <span>Review</span>
            </button>
          </div>
        </div>

        {/* Zeigarnik Open Loops Banner + Loss-Aversion Streak Protection */}
        <div
          className={`rounded-2xl p-3.5 sm:p-4 border flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
            totalOpenLoops === 0 && (dailyProgress.totalScheduled > 0 || stats.total > 0)
              ? 'bg-[#35D49A]/10 border-[#35D49A]/35'
              : 'bg-[var(--bg-surface)] border-[#7C5CFC]/35'
          }`}
        >
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                totalOpenLoops === 0
                  ? 'bg-[#35D49A]/20 text-[var(--accent-success-text)]'
                  : 'bg-[#7C5CFC]/15 text-[var(--accent-primary-text)]'
              }`}
            >
              {totalOpenLoops === 0 ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : (
                <Zap className="w-5 h-5" />
              )}
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-[var(--text-secondary)] block">
                {totalOpenLoops === 0 ? 'Daily Loop Closed' : 'Open Loops Remaining'}
              </span>
              <p className="text-xs sm:text-sm font-bold text-[var(--text-primary)] leading-snug">
                {openLoopsHeadline}
              </p>
            </div>
          </div>

          <div
            className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 shrink-0 ${
              openHabitsRemaining > 0 && globalStreak.currentStreak > 0
                ? 'bg-amber-500/10 border-amber-500/35 text-[var(--accent-warning-text)]'
                : 'bg-[var(--bg-surface-muted)] border-[var(--border-subtle)] text-[var(--accent-success-text)]'
            }`}
          >
            <Shield className="w-4 h-4 shrink-0" />
            <span>{streakProtectionCue}</span>
          </div>
        </div>

        {/* Today's Non-Negotiables Commitment Strip (1-3 pinned personal commitments) */}
        <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3 sm:px-4 flex flex-col md:flex-row md:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 shrink-0">
            <Pin className="w-3.5 h-3.5 text-[var(--accent-primary-text)] shrink-0" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-primary)] whitespace-nowrap">
              Today&apos;s Non-Negotiables
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#7C5CFC]/15 text-[var(--accent-primary-text)] text-[10px] font-mono font-bold whitespace-nowrap">
              {totalPinnedCount}/3 pinned
            </span>
          </div>

          {totalPinnedCount === 0 ? (
            <p className="text-[11px] text-[var(--text-secondary)]">
              Pin 1–3 key routines or tasks below to lock in today&apos;s non-negotiable commitments.
            </p>
          ) : (
            <div className="flex items-center flex-wrap gap-2 min-w-0">
              {pinnedHabits.map((habit) => {
                const isDone = completions.some(
                  (c) => c.habitId === habit.id && c.dateKey === todayKey && c.status === 'completed'
                );
                return (
                  <div
                    key={habit.id}
                    className={`inline-flex items-center gap-1.5 pl-2 pr-1.5 py-1 rounded-xl border text-xs transition max-w-full ${
                      isDone
                        ? 'bg-[#35D49A]/12 border-[#35D49A]/35 text-[var(--accent-success-text)]'
                        : 'bg-[var(--bg-surface-muted)] border-[#7C5CFC]/35 text-[var(--text-primary)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleCompletion(habit, todayKey)}
                      className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 transition ${
                        isDone
                          ? 'bg-[#35D49A] border-[#35D49A] text-[#080B12]'
                          : 'border-[var(--border-strong)] hover:border-[#35D49A]'
                      }`}
                      title={isDone ? 'Completed' : 'Mark complete'}
                    >
                      {isDone && <Check className="w-3 h-3 stroke-[3]" />}
                    </button>
                    <span className={`font-medium truncate max-w-[160px] ${isDone ? 'line-through opacity-75' : ''}`}>
                      {habit.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleNonNegotiable('habit', habit.id, todayKey)}
                      className="p-0.5 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] shrink-0"
                      title="Unpin Non-Negotiable"
                      aria-label={`Unpin ${habit.title}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}

              {pinnedTasks.map((task) => (
                <div
                  key={task.id}
                  className={`inline-flex items-center gap-1.5 pl-2 pr-1.5 py-1 rounded-xl border text-xs transition max-w-full ${
                    task.completed
                      ? 'bg-[#35D49A]/12 border-[#35D49A]/35 text-[var(--accent-success-text)]'
                      : 'bg-[var(--bg-surface-muted)] border-[#7C5CFC]/35 text-[var(--text-primary)]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleComplete(task.id)}
                    className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 transition ${
                      task.completed
                        ? 'bg-[#35D49A] border-[#35D49A] text-[#080B12]'
                        : 'border-[var(--border-strong)] hover:border-[#35D49A]'
                    }`}
                    title={task.completed ? 'Completed' : 'Mark complete'}
                  >
                    {task.completed && <Check className="w-3 h-3 stroke-[3]" />}
                  </button>
                  <span className={`font-medium truncate max-w-[160px] ${task.completed ? 'line-through opacity-75' : ''}`}>
                    {task.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleNonNegotiable('task', task.id, todayKey)}
                    className="p-0.5 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] shrink-0"
                    title="Unpin Non-Negotiable"
                    aria-label={`Unpin ${task.title}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 2. TELEMETRY DECK: GOAL-GRADIENT KPI CARDS (NO CLIPPING AT 375px / 960px / 1280px+) */}
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {/* CARD 1: HABITS ENGINE (GOAL-GRADIENT RING) */}
        <div className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col justify-between hover:border-[#7C5CFC]/40 transition min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider flex items-center gap-1.5 whitespace-nowrap">
              <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-success-text)] shrink-0" />
              <span>Habits Engine</span>
            </span>
            <span className="text-[11px] font-mono-num font-bold text-[var(--accent-success-text)] whitespace-nowrap shrink-0">
              {dailyProgress.completedCount}/{dailyProgress.totalScheduled}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2.5 my-2.5">
            <div className="min-w-0">
              <div className="text-2xl sm:text-3xl font-black font-mono-num text-[var(--text-primary)]">
                {dailyProgress.percentage}%
              </div>
              <span className="text-[11px] font-medium text-[var(--text-secondary)] block leading-snug">
                {habitProximityCue}
              </span>
            </div>

            {/* Dynamic Goal-Gradient Donut Gauge */}
            <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
              <svg className="w-12 h-12 -rotate-90" viewBox="0 0 44 44">
                <circle
                  cx="22"
                  cy="22"
                  r={habitRadius}
                  stroke="var(--ring-track)"
                  strokeWidth="4"
                  fill="none"
                />
                <circle
                  cx="22"
                  cy="22"
                  r={habitRadius}
                  stroke={habitRingColor}
                  className="transition-all duration-700 ease-out"
                  strokeWidth="4"
                  strokeDasharray={habitCircumference}
                  strokeDashoffset={habitOffset}
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center text-[10px] font-mono-num font-bold text-[var(--text-primary)]">
                {dailyProgress.percentage}%
              </div>
            </div>
          </div>

          <div className="w-full h-1.5 rounded-full bg-[var(--ring-track)] overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${dailyProgress.percentage}%`,
                backgroundColor: habitRingColor,
              }}
            />
          </div>
        </div>

        {/* CARD 2: TASKS VELOCITY (GOAL-GRADIENT RING) */}
        <div className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col justify-between hover:border-[#36C5F0]/40 transition min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider flex items-center gap-1.5 whitespace-nowrap">
              <ListTodo className="w-3.5 h-3.5 text-[var(--accent-cyan-text)] shrink-0" />
              <span>Tasks Velocity</span>
            </span>
            <span className="text-[11px] font-mono-num font-bold text-[var(--accent-cyan-text)] whitespace-nowrap shrink-0">
              {stats.completed}/{stats.total}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2.5 my-2.5">
            <div className="min-w-0">
              <div className="text-2xl sm:text-3xl font-black font-mono-num text-[var(--text-primary)]">
                {stats.completionRate}%
              </div>
              <span className="text-[11px] font-medium text-[var(--text-secondary)] block leading-snug">
                {taskProximityCue}
              </span>
            </div>

            <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
              <svg className="w-12 h-12 -rotate-90" viewBox="0 0 44 44">
                <circle
                  cx="22"
                  cy="22"
                  r={taskRadius}
                  stroke="var(--ring-track)"
                  strokeWidth="4"
                  fill="none"
                />
                <circle
                  cx="22"
                  cy="22"
                  r={taskRadius}
                  stroke={taskRingColor}
                  className="transition-all duration-700 ease-out"
                  strokeWidth="4"
                  strokeDasharray={taskCircumference}
                  strokeDashoffset={taskOffset}
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center text-[10px] font-mono-num font-bold text-[var(--text-primary)]">
                {stats.completionRate}%
              </div>
            </div>
          </div>

          <div className="w-full h-1.5 rounded-full bg-[var(--ring-track)] overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${stats.completionRate}%`,
                backgroundColor: taskRingColor,
              }}
            />
          </div>
        </div>

        {/* CARD 3: DUE RADAR */}
        <div className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col justify-between hover:border-[#FFB454]/40 transition min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider flex items-center gap-1.5 whitespace-nowrap">
              <Clock className="w-3.5 h-3.5 text-[var(--accent-warning-text)] shrink-0" />
              <span>Due Radar</span>
            </span>
            {stats.overdue > 0 && (
              <span className="px-1.5 py-0.5 rounded bg-rose-500/15 text-[var(--accent-danger-text)] border border-rose-500/30 font-bold text-[10px] whitespace-nowrap shrink-0">
                {stats.overdue} LATE
              </span>
            )}
          </div>

          <div className="flex items-center justify-between gap-2.5 my-2.5">
            <div className="min-w-0">
              <div className="flex items-baseline gap-1.5">
                <span
                  className={`text-2xl sm:text-3xl font-black font-mono-num ${
                    stats.overdue > 0
                      ? 'text-[var(--accent-danger-text)]'
                      : stats.dueToday > 0
                      ? 'text-[var(--accent-warning-text)]'
                      : 'text-[var(--text-primary)]'
                  }`}
                >
                  {stats.dueToday}
                </span>
                <span className="text-xs text-[var(--text-secondary)] font-medium whitespace-nowrap">
                  due today
                </span>
              </div>
              <span className="text-[11px] text-[var(--text-secondary)] block">
                {stats.urgentOrHigh} high priority
              </span>
            </div>

            {/* Tactical Horizon 3-Column Mini Bar Graph */}
            <div className="flex items-end gap-1.5 h-10 px-2 py-1 bg-[var(--bg-surface-muted)] rounded-xl border border-[var(--border-subtle)] shrink-0">
              <div className="flex flex-col items-center gap-0.5">
                <div
                  className="w-2 rounded-t bg-rose-500 transition-all duration-500"
                  style={{ height: `${Math.min(24, Math.max(4, stats.overdue * 7))}px` }}
                  title={`${stats.overdue} Overdue`}
                />
                <span className="text-[8px] font-mono text-[var(--accent-danger-text)]">O</span>
              </div>
              <div className="flex flex-col items-center gap-0.5">
                <div
                  className="w-2 rounded-t bg-[#FFB454] transition-all duration-500"
                  style={{ height: `${Math.min(24, Math.max(4, stats.dueToday * 6))}px` }}
                  title={`${stats.dueToday} Due Today`}
                />
                <span className="text-[8px] font-mono text-[var(--accent-warning-text)]">T</span>
              </div>
              <div className="flex flex-col items-center gap-0.5">
                <div
                  className="w-2 rounded-t bg-[#36C5F0] transition-all duration-500"
                  style={{ height: `${Math.min(24, Math.max(4, stats.pending * 3))}px` }}
                  title={`${stats.pending} Pending`}
                />
                <span className="text-[8px] font-mono text-[var(--accent-cyan-text)]">P</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] text-[var(--text-secondary)] pt-1.5 border-t border-[var(--border-subtle)] font-mono-num">
            <span>
              Late: <strong className={stats.overdue > 0 ? 'text-[var(--accent-danger-text)]' : 'text-[var(--text-primary)]'}>{stats.overdue}</strong>
            </span>
            <span>
              Today: <strong className="text-[var(--accent-warning-text)]">{stats.dueToday}</strong>
            </span>
            <span>
              Total: <strong className="text-[var(--text-primary)]">{stats.total}</strong>
            </span>
          </div>
        </div>

        {/* CARD 4: STREAK & VELOCITY */}
        <div className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col justify-between hover:border-[#7C5CFC]/40 transition min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider flex items-center gap-1.5 whitespace-nowrap">
              <Flame className="w-3.5 h-3.5 text-[var(--accent-warning-text)] shrink-0" />
              <span>Velocity</span>
            </span>
            <span className="text-[11px] font-mono-num font-bold text-[var(--accent-primary-text)] whitespace-nowrap shrink-0">
              {weeklyConsistencyRate}% 7d
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 my-2.5">
            <div className="min-w-0">
              <div className="flex items-baseline gap-1">
                <span className="text-2xl sm:text-3xl font-black font-mono-num text-[var(--accent-warning-text)]">
                  {globalStreak.currentStreak}
                </span>
                <span className="text-xs text-[var(--text-secondary)]">d streak</span>
              </div>
              <span className="text-[11px] text-[var(--text-secondary)] block">
                {openHabitsRemaining > 0 && globalStreak.currentStreak > 0
                  ? 'Protect streak today'
                  : `Best: ${globalStreak.bestStreak}d`}
              </span>
            </div>

            {/* 7-Day Sparkline Bar Chart */}
            <div className="flex items-end gap-1 h-10 px-2 py-1 bg-[var(--bg-surface-muted)] rounded-xl border border-[var(--border-subtle)] shrink-0">
              {last7DaysVelocity.map((day, idx) => (
                <div key={idx} className="flex flex-col items-center gap-0.5">
                  <div
                    className={`w-1.5 rounded-t transition-all duration-500 ${
                      day.isToday
                        ? 'bg-gradient-to-t from-[#7C5CFC] to-[#36C5F0]'
                        : day.rate > 0
                        ? 'bg-[#35D49A]/85'
                        : 'bg-[var(--ring-track)]'
                    }`}
                    style={{ height: `${Math.max(4, Math.round((day.rate / 100) * 24))}px` }}
                    title={`${day.dayLabel}: ${day.rate}%`}
                  />
                  <span
                    className={`text-[7px] font-mono ${
                      day.isToday ? 'text-[var(--accent-cyan-text)] font-bold' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {day.dayLabel}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] text-[var(--text-secondary)] pt-1.5 border-t border-[var(--border-subtle)] font-mono-num">
            <span>Weekly Consistency</span>
            <span className="text-[var(--text-primary)] font-bold">{weeklyConsistencyRate}%</span>
          </div>
        </div>
      </div>

      {/* 3. CONTAINED HORIZONTAL SCROLLABLE DUE TASKS LINE */}
      <div className="relative z-10 pt-4 border-t border-[var(--border-subtle)] space-y-3 min-w-0">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="w-6 h-6 rounded-lg bg-[#36C5F0]/15 flex items-center justify-center text-[var(--accent-cyan-text)] shrink-0">
              <Zap className="w-3.5 h-3.5" />
            </div>
            <h2 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2 flex-wrap">
              <span className="whitespace-nowrap">Due Tasks & Action Protocols</span>
              <span className="px-2 py-0.5 rounded-full bg-[#7C5CFC]/15 text-[var(--accent-primary-text)] text-[10px] font-mono-num normal-case whitespace-nowrap shrink-0">
                {dueOrActionTasks.length} active
              </span>
            </h2>
          </div>

          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            {/* Quick-add task input */}
            <form onSubmit={handleQuickAddTask} className="flex items-center gap-1.5 flex-1 sm:flex-initial min-w-0">
              <input
                type="text"
                value={quickTaskTitle}
                onChange={(e) => setQuickTaskTitle(e.target.value)}
                placeholder="Quick-add task due today..."
                className="px-2.5 py-1.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#36C5F0] transition w-full sm:w-52 md:w-56"
              />
              <button
                type="submit"
                disabled={!quickTaskTitle.trim() || isAddingTask}
                className="p-1.5 rounded-xl bg-[#36C5F0]/15 text-[var(--accent-cyan-text)] hover:bg-[#36C5F0]/25 border border-[#36C5F0]/35 transition disabled:opacity-40 shrink-0"
                title="Add task"
                aria-label="Quick add task"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </form>

            {/* Scroll Navigation Arrows */}
            {dueOrActionTasks.length > 2 && (
              <div className="hidden sm:flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => scrollTasks('left')}
                  className="p-1.5 rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--hover-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition"
                  title="Scroll left"
                  aria-label="Scroll due tasks left"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollTasks('right')}
                  className="p-1.5 rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--hover-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition"
                  title="Scroll right"
                  aria-label="Scroll due tasks right"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <Link
              to="/tasks"
              className="text-[11px] text-[var(--accent-cyan-text)] hover:underline flex items-center gap-1 shrink-0 font-semibold px-1 whitespace-nowrap"
            >
              <span>All Tasks</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {dueOrActionTasks.length === 0 ? (
          <div className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-between gap-3 text-xs text-[var(--text-secondary)]">
            <div className="flex items-center gap-2 text-[var(--accent-success-text)]">
              <Check className="w-4 h-4 shrink-0" />
              <span className="font-semibold text-[var(--text-primary)]">
                All due tasks and priority action items are cleared for today!
              </span>
            </div>
            {onOpenNewTask && (
              <button
                type="button"
                onClick={onOpenNewTask}
                className="text-xs text-[var(--accent-cyan-text)] hover:underline font-semibold whitespace-nowrap shrink-0"
              >
                + Create new task
              </button>
            )}
          </div>
        ) : (
          <div className="min-w-0 w-full overflow-hidden">
            <div
              ref={taskScrollRef}
              className="flex flex-nowrap items-stretch gap-3 overflow-x-auto pb-2 pt-1 scroll-smooth snap-x snap-mandatory overscroll-x-contain [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {dueOrActionTasks.map((task) => {
                const isOverdue = task.dueDate && task.dueDate < todayKey;
                const isDueToday = task.dueDate === todayKey;
                const isPinned = activeNonNegotiables.taskIds.includes(task.id);

                return (
                  <div
                    key={task.id}
                    className={`snap-start shrink-0 w-[250px] sm:w-[290px] p-3 rounded-2xl border transition-all duration-200 group flex items-start gap-2.5 ${
                      isOverdue
                        ? 'bg-rose-500/10 border-rose-500/40 hover:border-rose-400'
                        : isPinned
                        ? 'bg-[var(--bg-surface)] border-[#7C5CFC]/50 shadow-sm'
                        : isDueToday
                        ? 'bg-[var(--bg-surface)] border-amber-500/35 hover:border-amber-400'
                        : 'bg-[var(--bg-surface)] border-[var(--border-strong)] hover:border-[#7C5CFC]/50'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleComplete(task.id)}
                      className="mt-0.5 w-5 h-5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-input)] hover:border-[#35D49A] hover:bg-[#35D49A]/20 text-transparent hover:text-[#35D49A] flex items-center justify-center transition shrink-0 active:scale-90"
                      title="Mark task complete"
                      aria-label={`Complete ${task.title}`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {isPinned && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#7C5CFC]/15 text-[var(--accent-primary-text)] border border-[#7C5CFC]/35 uppercase whitespace-nowrap">
                            Non-Negotiable
                          </span>
                        )}
                        {isOverdue && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-500/15 text-[var(--accent-danger-text)] border border-rose-500/35 uppercase whitespace-nowrap">
                            Overdue
                          </span>
                        )}
                        {isDueToday && !isOverdue && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500/15 text-[var(--accent-warning-text)] border border-amber-500/35 uppercase whitespace-nowrap">
                            Due Today
                          </span>
                        )}
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase border whitespace-nowrap ${
                            priorityStyles[task.priority].color
                          }`}
                        >
                          {priorityStyles[task.priority].label}
                        </span>
                      </div>

                      <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                        {task.title}
                      </p>

                      <div className="flex items-center justify-between text-[10px] text-[var(--text-secondary)] pt-0.5">
                        {task.dueTime ? (
                          <div className="flex items-center gap-1 text-[var(--accent-warning-text)]">
                            <Clock className="w-3 h-3" />
                            <span>{task.dueTime}</span>
                          </div>
                        ) : task.dueDate ? (
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            <span>{task.dueDate}</span>
                          </div>
                        ) : (
                          <span>Pending Closure</span>
                        )}

                        {task.subtasks && task.subtasks.length > 0 && (
                          <span className="font-mono-num text-[9px] text-[var(--accent-cyan-text)]">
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
            <div className="flex items-center justify-between text-[10px] text-[var(--text-muted)] pt-1 px-1 sm:hidden">
              <span>Swipe left/right to view due tasks →</span>
              <span>{dueOrActionTasks.length} items</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
