import React, { useState, useMemo } from 'react';
import {
  Plus,
  CheckCircle2,
  Lightbulb,
  LayoutDashboard,
  ChevronDown,
  ChevronUp,
  Check,
  Clock,
  Trophy,
  AlertCircle,
} from 'lucide-react';
import { useHabits } from '../context/HabitContext';
import { useTasks } from '../context/TaskContext';
import { useAuth } from '../context/AuthContext';
import { CommandCenterHero } from '../components/dashboard/CommandCenterHero';
import { WeeklyMiniChart } from '../components/dashboard/WeeklyMiniChart';
import { UpcomingRemindersCard } from '../components/dashboard/UpcomingRemindersCard';
import { DailyReviewCard } from '../components/dashboard/DailyReviewCard';
import { DateNavigator } from '../components/habits/DateNavigator';
import { HabitCard } from '../components/habits/HabitCard';
import { HabitFormModal } from '../components/habits/HabitFormModal';
import { TaskFormModal } from '../components/tasks/TaskFormModal';
import { DailyReviewTemplateModal } from '../components/notes/DailyReviewTemplateModal';
import { TodayTasksCard } from '../components/dashboard/TodayTasksCard';
import { DashboardIdeasManagementSection } from '../components/dashboard/DashboardIdeasManagementSection';
import { DashboardRecentActivity } from '../components/dashboard/DashboardRecentActivity';
import { DashboardWeeklyOverview } from '../components/dashboard/DashboardWeeklyOverview';
import { useIdeas } from '../context/IdeaContext';
import { Habit } from '../types';
import { formatDateKey, isHabitScheduledOnDate } from '../utils/date';
import { computeAnalytics } from '../services/analytics';

interface CompletedWinEntry {
  id: string;
  kind: 'habit' | 'task';
  title: string;
  category: string;
  timestamp?: string;
  onUndo: () => void;
}

function formatWinTime(iso?: string): string {
  if (!iso) return 'Locked in';
  try {
    return new Date(iso).toLocaleTimeString(undefined, {
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return 'Locked in';
  }
}

export const DashboardPage: React.FC = () => {
  const {
    habits,
    completions,
    notes,
    selectedDate,
    setSelectedDate,
    selectedDateKey,
    addHabit,
    editHabit,
    deleteHabit,
    toggleArchive,
    togglePause,
    toggleCompletion,
    addNote,
  } = useHabits();

  const { tasks, toggleComplete } = useTasks();
  const { userSettings, toggleNonNegotiable } = useAuth();
  const { ideas } = useIdeas();

  // Active module view within 1st Dashboard
  const [dashboardFocus, setDashboardFocus] = useState<'all' | 'protocols' | 'ideas'>('all');
  const [winsExpanded, setWinsExpanded] = useState(true);
  const [pinNotice, setPinNotice] = useState<string | null>(null);

  const [isNewHabitModalOpen, setIsNewHabitModalOpen] = useState(false);
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

  const todayKey = formatDateKey(new Date());

  // Compute 7-day consistency rate from actual Firestore data
  const weeklyAnalytics = computeAnalytics(habits, completions, 7, selectedDate);

  const pinnedHabitIds = useMemo(() => {
    const saved = userSettings?.nonNegotiables;
    if (!saved || saved.dateKey !== todayKey) return [] as string[];
    return saved.habitIds || [];
  }, [userSettings?.nonNegotiables, todayKey]);

  // Scheduled habits for currently selected date, split into Open Loops vs Completed Wins
  const activeHabits = habits.filter((h) => !h.isArchived && !h.isPaused);
  const scheduledForSelectedDate = activeHabits.filter((h) =>
    isHabitScheduledOnDate(h, selectedDate)
  );

  const { openHabits, completedHabits } = useMemo(() => {
    const open: Habit[] = [];
    const done: Habit[] = [];

    scheduledForSelectedDate.forEach((h) => {
      const comp = completions.find(
        (c) => c.habitId === h.id && c.dateKey === selectedDateKey && c.status === 'completed'
      );
      if (comp) {
        done.push(h);
      } else {
        open.push(h);
      }
    });

    // Prioritize Non-Negotiables at the top of Open Loops
    open.sort((a, b) => {
      const aPinned = selectedDateKey === todayKey && pinnedHabitIds.includes(a.id) ? 1 : 0;
      const bPinned = selectedDateKey === todayKey && pinnedHabitIds.includes(b.id) ? 1 : 0;
      if (aPinned !== bPinned) return bPinned - aPinned;
      return (a.order || 0) - (b.order || 0);
    });

    return { openHabits: open, completedHabits: done };
  }, [scheduledForSelectedDate, completions, selectedDateKey, todayKey, pinnedHabitIds]);

  // Completed Wins Locked In (completed habits + completed tasks for selectedDateKey)
  const completedWins = useMemo<CompletedWinEntry[]>(() => {
    const entries: CompletedWinEntry[] = [];

    completedHabits.forEach((habit) => {
      const comp = completions.find(
        (c) => c.habitId === habit.id && c.dateKey === selectedDateKey && c.status === 'completed'
      );
      entries.push({
        id: `habit_${habit.id}`,
        kind: 'habit',
        title: habit.title,
        category: habit.category,
        timestamp: comp?.completedAt || comp?.updatedAt,
        onUndo: () => toggleCompletion(habit, selectedDateKey),
      });
    });

    tasks.forEach((task) => {
      if (!task.completed) return;
      const completedOnDay =
        (task.completedAt && formatDateKey(new Date(task.completedAt)) === selectedDateKey) ||
        (!task.completedAt && task.dueDate === selectedDateKey);
      if (completedOnDay) {
        entries.push({
          id: `task_${task.id}`,
          kind: 'task',
          title: task.title,
          category: task.category || 'Task',
          timestamp: task.completedAt || task.updatedAt,
          onUndo: () => toggleComplete(task.id),
        });
      }
    });

    return entries.sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || ''));
  }, [completedHabits, completions, selectedDateKey, tasks, toggleCompletion, toggleComplete]);

  const handleToggleHabitPin = async (habitId: string) => {
    const res = await toggleNonNegotiable('habit', habitId, todayKey);
    if (!res.ok && res.reason === 'limit_reached') {
      setPinNotice('You can pin up to 3 Non-Negotiables per day. Unpin one to swap.');
      setTimeout(() => setPinNotice(null), 4000);
    }
  };

  const handleTaskPinLimit = () => {
    setPinNotice('You can pin up to 3 Non-Negotiables per day. Unpin one to swap.');
    setTimeout(() => setPinNotice(null), 4000);
  };

  const todayNotes = notes.filter((n) => n.dateKey === selectedDateKey);

  return (
    <div className="space-y-6">
      {/* 1. TOP EXECUTIVE SUMMARY */}
      <CommandCenterHero
        onOpenNewHabit={() => setIsNewHabitModalOpen(true)}
        onOpenNewTask={() => setIsNewTaskModalOpen(true)}
        onOpenDailyReview={() => setIsReviewModalOpen(true)}
        weeklyConsistencyRate={weeklyAnalytics.averageRate}
      />

      {/* DASHBOARD MODULE FOCUS SWITCHER (No horizontal clipping at 960px or 375px) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)]">
        <div className="flex items-center flex-wrap gap-1.5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setDashboardFocus('all')}
            className={`min-h-[36px] px-3 sm:px-3.5 py-1.5 rounded-xl flex items-center gap-2 whitespace-nowrap transition ${
              dashboardFocus === 'all'
                ? 'bg-gradient-to-r from-[#7C5CFC] to-[#6848F2] text-white shadow-sm shadow-[#7C5CFC]/20'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5 shrink-0" />
            <span>Complete Command Center</span>
          </button>

          <button
            type="button"
            onClick={() => setDashboardFocus('protocols')}
            className={`min-h-[36px] px-3 sm:px-3.5 py-1.5 rounded-xl flex items-center gap-2 whitespace-nowrap transition ${
              dashboardFocus === 'protocols'
                ? 'bg-[#36C5F0] text-slate-950 font-bold shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>Scheduled Protocols</span>
          </button>

          <button
            type="button"
            onClick={() => setDashboardFocus('ideas')}
            className={`min-h-[36px] px-3 sm:px-3.5 py-1.5 rounded-xl flex items-center gap-2 whitespace-nowrap transition ${
              dashboardFocus === 'ideas'
                ? 'bg-[#FFB454] text-slate-950 font-bold shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]'
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5 shrink-0" />
            <span>Ideas Management</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-black/15 font-mono-num">
              {ideas.length}
            </span>
          </button>
        </div>

        <div className="hidden lg:flex items-center gap-2 text-xs font-mono-num text-[var(--text-secondary)] px-2 shrink-0">
          <span>{habits.length} habits</span>
          <span>·</span>
          <span>{ideas.length} ideas</span>
        </div>
      </div>

      {/* Inline Non-Negotiable Limit Feedback */}
      {pinNotice && (
        <div
          role="status"
          className="p-3 rounded-xl bg-amber-500/12 border border-amber-500/35 text-[var(--accent-warning-text)] text-xs font-medium flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{pinNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setPinNotice(null)}
            className="text-xs font-bold px-1.5"
          >
            ×
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. ACTIVE OPEN LOOPS & 3. COMPLETED WINS LOCKED IN */}
      {/* ========================================================================= */}
      {(dashboardFocus === 'all' || dashboardFocus === 'protocols') && (
        <section className="space-y-6">
          {/* Date Navigator */}
          <DateNavigator
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
          />

          {/* Main Checklist & Side Telemetry Split */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Open Loops First, Then Collapsible Completed Wins */}
            <div className="lg:col-span-2 space-y-5">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
                    <span>Scheduled Protocols</span>
                    {openHabits.length > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-[var(--accent-warning-text)] border border-amber-500/30 text-[11px] font-mono-num font-bold whitespace-nowrap">
                        {openHabits.length} open
                      </span>
                    )}
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {openHabits.length > 0
                      ? `${openHabits.length} routine${openHabits.length === 1 ? '' : 's'} pending closure · ${completedHabits.length} locked in`
                      : `${scheduledForSelectedDate.length} routines scheduled · all closed for this day`}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsNewHabitModalOpen(true)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--accent-cyan-text)] hover:border-[#36C5F0]/40 flex items-center gap-1.5 transition whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Routine</span>
                </button>
              </div>

              {scheduledForSelectedDate.length === 0 ? (
                <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-8 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-[var(--text-muted)] mx-auto" />
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    No habits scheduled for this day
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] max-w-sm mx-auto">
                    Take this opportunity to rest or add a new scheduled habit to your daily roster.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsNewHabitModalOpen(true)}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-[#7C5CFC] text-white text-xs font-semibold hover:bg-[#6848F2] transition"
                  >
                    Create Habit
                  </button>
                </div>
              ) : (
                <>
                  {/* ACTIVE OPEN LOOPS (Highest Contrast) */}
                  {openHabits.length === 0 ? (
                    <div className="rounded-2xl bg-[#35D49A]/10 border border-[#35D49A]/35 p-5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[#35D49A]/20 text-[var(--accent-success-text)] flex items-center justify-center shrink-0">
                          <CheckCircle2 className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[var(--text-primary)]">
                            All scheduled routines completed!
                          </p>
                          <p className="text-xs text-[var(--text-secondary)]">
                            Every protocol for this day is locked in below.
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {openHabits.map((habit) => {
                        const completion = completions.find(
                          (c) => c.habitId === habit.id && c.dateKey === selectedDateKey
                        );
                        return (
                          <HabitCard
                            key={habit.id}
                            habit={habit}
                            completion={completion}
                            allCompletions={completions}
                            dateKey={selectedDateKey}
                            isPinnedNonNegotiable={
                              selectedDateKey === todayKey && pinnedHabitIds.includes(habit.id)
                            }
                            onToggleNonNegotiable={
                              selectedDateKey === todayKey ? handleToggleHabitPin : undefined
                            }
                            onToggle={(h) => toggleCompletion(h, selectedDateKey)}
                            onEdit={(h) => setEditingHabit(h)}
                            onArchive={toggleArchive}
                            onPause={togglePause}
                            onDelete={deleteHabit}
                          />
                        );
                      })}
                    </div>
                  )}

                  {/* 3. COMPLETED TODAY / WINS LOCKED IN (Collapsible Positive Reinforcement) */}
                  <div className="rounded-2xl bg-[var(--bg-card)] border border-[#35D49A]/30 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setWinsExpanded((prev) => !prev)}
                      className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[var(--hover-surface)] transition"
                      aria-expanded={winsExpanded}
                    >
                      <div className="flex items-center gap-2.5 flex-wrap min-w-0">
                        <div className="w-7 h-7 rounded-lg bg-[#35D49A]/15 text-[var(--accent-success-text)] flex items-center justify-center shrink-0">
                          <Trophy className="w-4 h-4" />
                        </div>
                        <span className="text-xs sm:text-sm font-bold text-[var(--text-primary)]">
                          Completed Today / Wins Locked In
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#35D49A]/15 border border-[#35D49A]/30 text-[var(--accent-success-text)] text-[11px] font-mono-num font-bold whitespace-nowrap">
                          {completedWins.length} {completedWins.length === 1 ? 'win' : 'wins'} secured{' '}
                          {selectedDateKey === todayKey ? 'today' : `on ${selectedDateKey}`}
                        </span>
                      </div>

                      {winsExpanded ? (
                        <ChevronUp className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
                      )}
                    </button>

                    {winsExpanded && (
                      <div className="px-4 pb-4 pt-1 border-t border-[var(--border-subtle)] space-y-2">
                        {completedWins.length === 0 ? (
                          <p className="text-xs text-[var(--text-secondary)] py-2">
                            Complete your first open routine or task above to lock in today&apos;s first win.
                          </p>
                        ) : (
                          completedWins.map((win) => (
                            <div
                              key={win.id}
                              className="p-2.5 sm:px-3 rounded-xl bg-[#35D49A]/8 border border-[#35D49A]/25 flex items-center justify-between gap-3"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <button
                                  type="button"
                                  onClick={win.onUndo}
                                  className="w-5 h-5 rounded-md bg-[#35D49A] text-[#080B12] flex items-center justify-center shrink-0 hover:brightness-95 transition"
                                  title="Reopen item"
                                  aria-label={`Reopen ${win.title}`}
                                >
                                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                                </button>
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-[var(--text-primary)] line-through opacity-80 truncate">
                                    {win.title}
                                  </p>
                                  <span className="text-[10px] text-[var(--text-secondary)]">
                                    {win.kind === 'habit' ? 'Routine' : 'Task'} · {win.category}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <span className="text-[10px] font-mono-num text-[var(--accent-success-text)] flex items-center gap-1 whitespace-nowrap">
                                  <Clock className="w-3 h-3" />
                                  {formatWinTime(win.timestamp)}
                                </span>
                                <button
                                  type="button"
                                  onClick={win.onUndo}
                                  className="text-[10px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-2 py-1 rounded-lg bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)] transition"
                                >
                                  Undo
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Right 1 Col: Action Tasks, Mini Pulse, Reminders & Review Shortcut */}
            <div className="space-y-6">
              <TodayTasksCard onPinLimitReached={handleTaskPinLimit} />

              <WeeklyMiniChart
                habits={habits}
                completions={completions}
                referenceDate={selectedDate}
              />

              <UpcomingRemindersCard
                habits={habits}
                completions={completions}
                dateKey={selectedDateKey}
                onToggleCompletion={(h) => toggleCompletion(h, selectedDateKey)}
              />

              <DailyReviewCard
                todayNotes={todayNotes}
                onOpenReviewModal={() => setIsReviewModalOpen(true)}
              />
            </div>
          </div>
        </section>
      )}

      {/* IDEAS MANAGEMENT SECTION (INTEGRATED DIRECTLY IN 1ST DASHBOARD) */}
      {(dashboardFocus === 'all' || dashboardFocus === 'ideas') && (
        <DashboardIdeasManagementSection />
      )}

      {/* COMBINED WEEKLY VELOCITY & REAL ACTIVITY FEED */}
      {dashboardFocus === 'all' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
          <DashboardWeeklyOverview
            habits={habits}
            completions={completions}
            ideas={ideas}
          />
          <DashboardRecentActivity
            habits={habits}
            completions={completions}
            notes={notes}
            ideas={ideas}
          />
        </div>
      )}

      {/* Habit Create / Edit Modals */}
      <HabitFormModal
        isOpen={isNewHabitModalOpen}
        onClose={() => setIsNewHabitModalOpen(false)}
        onSave={async (data) => {
          await addHabit(data);
        }}
      />

      {editingHabit && (
        <HabitFormModal
          isOpen={true}
          onClose={() => setEditingHabit(null)}
          initialHabit={editingHabit}
          onSave={async (data) => {
            await editHabit(editingHabit.id, data);
            setEditingHabit(null);
          }}
        />
      )}

      {/* Daily Review Template Modal */}
      <DailyReviewTemplateModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        selectedDate={selectedDate}
        existingNote={todayNotes.find(
          (n) => n.category === 'reflection' || !!n.reviewAnswers
        )}
        onSave={async (data) => {
          await addNote(data);
        }}
      />

      {/* Task Creation Modal */}
      <TaskFormModal
        isOpen={isNewTaskModalOpen}
        onClose={() => setIsNewTaskModalOpen(false)}
      />
    </div>
  );
};
