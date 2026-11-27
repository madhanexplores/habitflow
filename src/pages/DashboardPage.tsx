import React, { useState } from 'react';
import { Plus, CheckCircle2, Flame, Sparkles, Lightbulb, LayoutDashboard, Calendar } from 'lucide-react';
import { useHabits } from '../context/HabitContext';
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
import { isHabitScheduledOnDate } from '../utils/date';
import { computeAnalytics } from '../services/analytics';

export const DashboardPage: React.FC = () => {
  const {
    habits,
    completions,
    notes,
    selectedDate,
    setSelectedDate,
    selectedDateKey,
    dailyProgress,
    addHabit,
    editHabit,
    deleteHabit,
    toggleArchive,
    togglePause,
    toggleCompletion,
    updateMeasurableProgress,
    addNote,
  } = useHabits();

  const { ideas } = useIdeas();

  // Active module view within 1st Dashboard
  const [dashboardFocus, setDashboardFocus] = useState<'all' | 'protocols' | 'ideas'>('all');

  const [isNewHabitModalOpen, setIsNewHabitModalOpen] = useState(false);
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

  // Compute 7-day consistency rate from actual Firestore data
  const weeklyAnalytics = computeAnalytics(habits, completions, 7, selectedDate);

  // Scheduled habits for currently selected date
  const activeHabits = habits.filter((h) => !h.isArchived && !h.isPaused);
  const scheduledForSelectedDate = activeHabits.filter((h) =>
    isHabitScheduledOnDate(h, selectedDate)
  );

  const todayNotes = notes.filter((n) => n.dateKey === selectedDateKey);

  return (
    <div className="space-y-6">
      {/* Hero Command Center Header */}
      <CommandCenterHero
        onOpenNewHabit={() => setIsNewHabitModalOpen(true)}
        onOpenNewTask={() => setIsNewTaskModalOpen(true)}
        onOpenDailyReview={() => setIsReviewModalOpen(true)}
        weeklyConsistencyRate={weeklyAnalytics.averageRate}
      />

      {/* DASHBOARD MODULE FOCUS SWITCHER */}
      <div className="flex items-center justify-between p-1.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] overflow-x-auto">
        <div className="flex items-center gap-1.5 text-xs font-semibold">
          <button
            onClick={() => setDashboardFocus('all')}
            className={`min-h-[36px] px-3.5 py-1.5 rounded-xl flex items-center gap-2 whitespace-nowrap shrink-0 transition ${
              dashboardFocus === 'all'
                ? 'bg-gradient-to-r from-[#7C5CFC] to-[#6848F2] text-white shadow-md shadow-[#7C5CFC]/20'
                : 'text-[var(--text-secondary)] hover:text-white hover:bg-[var(--bg-secondary)]'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Complete Command Center</span>
          </button>

          <button
            onClick={() => setDashboardFocus('protocols')}
            className={`min-h-[36px] px-3.5 py-1.5 rounded-xl flex items-center gap-2 whitespace-nowrap shrink-0 transition ${
              dashboardFocus === 'protocols'
                ? 'bg-[#36C5F0] text-slate-950 font-bold shadow-md shadow-[#36C5F0]/20'
                : 'text-[var(--text-secondary)] hover:text-white hover:bg-[var(--bg-secondary)]'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Scheduled Protocols</span>
          </button>

          <button
            onClick={() => setDashboardFocus('ideas')}
            className={`min-h-[36px] px-3.5 py-1.5 rounded-xl flex items-center gap-2 whitespace-nowrap shrink-0 transition ${
              dashboardFocus === 'ideas'
                ? 'bg-[#FFB454] text-slate-950 font-bold shadow-md shadow-[#FFB454]/20'
                : 'text-[var(--text-secondary)] hover:text-white hover:bg-[var(--bg-secondary)]'
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Ideas Management</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-black/20">
              {ideas.length}
            </span>
          </button>
        </div>

        <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)] px-2">
          <span>{habits.length} habits</span>
          <span>·</span>
          <span>{ideas.length} ideas</span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 1. SCHEDULED PROTOCOLS & ROUTINES SECTION */}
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
            {/* Left 2 Cols: Today's Habit Checklist */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
                    Scheduled Protocols
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {scheduledForSelectedDate.length} routines scheduled for this day
                  </p>
                </div>

                <button
                  onClick={() => setIsNewHabitModalOpen(true)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs font-semibold text-[#36C5F0] hover:border-[#36C5F0]/40 flex items-center gap-1.5 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Routine</span>
                </button>
              </div>

              {scheduledForSelectedDate.length === 0 ? (
                <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-8 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-slate-600 mx-auto" />
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    No habits scheduled for this day
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] max-w-sm mx-auto">
                    Take this opportunity to rest or add a new scheduled habit to your daily roster.
                  </p>
                  <button
                    onClick={() => setIsNewHabitModalOpen(true)}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-[#7C5CFC] text-white text-xs font-semibold hover:bg-[#6848F2] transition"
                  >
                    Create Habit
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {scheduledForSelectedDate.map((habit) => {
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
            </div>

            {/* Right 1 Col: Mini Pulse, Reminders & Review Shortcut */}
            <div className="space-y-6">
              <TodayTasksCard />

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

      {/* ========================================================================= */}
      {/* 2. IDEAS MANAGEMENT SECTION (INTEGRATED DIRECTLY IN 1ST DASHBOARD) */}
      {/* ========================================================================= */}
      {(dashboardFocus === 'all' || dashboardFocus === 'ideas') && (
        <DashboardIdeasManagementSection />
      )}

      {/* ========================================================================= */}
      {/* 3. COMBINED WEEKLY VELOCITY & REAL ACTIVITY FEED */}
      {/* ========================================================================= */}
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
