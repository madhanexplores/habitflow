import React, { useState } from 'react';
import { ArrowRight, Rocket, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useHabits } from '../../context/HabitContext';
import { useTheme } from '../../context/ThemeContext';
import { formatDateKey } from '../../utils/date';

interface OnboardingModalProps {
  isOpen: boolean;
}

const GOALS = [
  'Deep Work & Focus',
  'Consistent Daily Coding',
  'Fitness & Physical Vitality',
  'Reading & Lifelong Learning',
  'Content Creation & Publishing',
  'College & Academic Discipline',
  'Personal Growth & Reflection',
];

function createStarterHabits() {
  const todayKey = formatDateKey(new Date());
  return [
    {
      title: 'Deep Focus Work Sprint',
      description: 'Uninterrupted creative and engineering sprint',
      category: 'Projects',
      habitType: 'binary' as const,
      targetValue: 1,
      unit: 'times',
      frequency: 'daily' as const,
      icon: 'code',
      color: '#7C5CFC',
      selectedWeekdays: [0, 1, 2, 3, 4, 5, 6],
      startDate: todayKey,
      reminderEnabled: true,
      reminderTime: '10:00',
      isArchived: false,
      isPaused: false,
      order: 1,
    },
    {
      title: 'Read Books & Mental Models',
      description: 'Expand mental models and strategic foundations',
      category: 'Learning',
      habitType: 'binary' as const,
      targetValue: 1,
      unit: 'times',
      frequency: 'daily' as const,
      icon: 'book',
      color: '#36C5F0',
      selectedWeekdays: [0, 1, 2, 3, 4, 5, 6],
      startDate: todayKey,
      reminderEnabled: true,
      reminderTime: '21:00',
      isArchived: false,
      isPaused: false,
      order: 2,
    },
    {
      title: 'Workout & Physical Training',
      description: 'Strength training, cardio, or active mobility',
      category: 'Fitness',
      habitType: 'binary' as const,
      targetValue: 1,
      unit: 'times',
      frequency: 'daily' as const,
      icon: 'dumbbell',
      color: '#35D49A',
      selectedWeekdays: [0, 1, 2, 3, 4, 5, 6],
      startDate: todayKey,
      reminderEnabled: false,
      isArchived: false,
      isPaused: false,
      order: 3,
    },
  ];
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ isOpen }) => {
  const { userProfile, completeOnboarding } = useAuth();
  const { addHabit } = useHabits();
  const { setTheme } = useTheme();

  const [displayName, setDisplayName] = useState(userProfile?.displayName || '');
  const [callsignError, setCallsignError] = useState<string | null>(null);
  const [themePreference, setThemePreference] = useState<'dark' | 'light'>('dark');
  const [selectedGoals, setSelectedGoals] = useState<string[]>([
    'Deep Work & Focus',
    'Consistent Daily Coding',
  ]);
  const [addStarters, setAddStarters] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const toggleGoal = (goal: string) => {
    if (selectedGoals.includes(goal)) {
      setSelectedGoals(selectedGoals.filter((g) => g !== goal));
    } else {
      setSelectedGoals([...selectedGoals, goal]);
    }
  };

  const handleFinish = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = displayName.trim();
    if (!trimmedName) {
      setCallsignError('Please enter your callsign to personalize your command center.');
      return;
    }

    setCallsignError(null);
    setSubmitting(true);
    try {
      setTheme(themePreference);
      await completeOnboarding(trimmedName, themePreference, selectedGoals);

      // Initialize starter habits if opted-in
      if (addStarters) {
        for (const habit of createStarterHabits()) {
          await addHabit(habit);
        }
      }
    } catch (err) {
      console.error('Onboarding completion error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-lg rounded-3xl bg-[var(--bg-card)] border border-[var(--border-subtle)] shadow-2xl p-6 sm:p-8 text-[var(--text-primary)] my-8 space-y-6">
        <div className="text-center space-y-1.5">
          <div className="w-12 h-12 rounded-2xl bg-[#7C5CFC]/15 border border-[#7C5CFC]/40 text-[var(--accent-cyan-text)] flex items-center justify-center mx-auto mb-2">
            <Rocket className="w-6 h-6" />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Welcome to HabitFlow
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Calibrate your command center to match your routine and aspirations
          </p>
        </div>

        <form onSubmit={handleFinish} noValidate className="space-y-5">
          {/* Callsign / Display Name */}
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Your Callsign / Name
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => {
                setDisplayName(e.target.value);
                if (callsignError && e.target.value.trim()) {
                  setCallsignError(null);
                }
              }}
              aria-invalid={!!callsignError}
              placeholder="e.g. Neo, Maya, Alexander"
              className={`w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-input)] border text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none ${
                callsignError
                  ? 'border-rose-500 focus:border-rose-500'
                  : 'border-[var(--border-strong)] focus:border-[#7C5CFC]'
              }`}
            />
            {callsignError && (
              <p role="alert" className="mt-1.5 text-[11px] font-medium text-[var(--accent-danger-text)] flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{callsignError}</span>
              </p>
            )}
          </div>

          {/* Theme Preference */}
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
              Preferred Command Center Theme
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setThemePreference('dark')}
                className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition ${
                  themePreference === 'dark'
                    ? 'bg-[#101522] border-[#7C5CFC] text-white shadow-lg shadow-[#7C5CFC]/20'
                    : 'bg-[var(--bg-surface-muted)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <div className="w-3 h-3 rounded-full bg-[#080B12] border border-[#7C5CFC]" />
                <span>Futuristic Dark</span>
              </button>

              <button
                type="button"
                onClick={() => setThemePreference('light')}
                className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition ${
                  themePreference === 'light'
                    ? 'bg-[#F4F6FB] border-[#7C5CFC] text-slate-900 shadow-md'
                    : 'bg-[var(--bg-surface-muted)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <div className="w-3 h-3 rounded-full bg-white border border-slate-300" />
                <span>Clean Light</span>
              </button>
            </div>
          </div>

          {/* General Goals */}
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
              Primary Focus & Goals (Select all that apply)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {GOALS.map((goal) => {
                const isSelected = selectedGoals.includes(goal);
                return (
                  <button
                    key={goal}
                    type="button"
                    onClick={() => toggleGoal(goal)}
                    className={`min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                      isSelected
                        ? 'bg-[#7C5CFC] text-white'
                        : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)]'
                    }`}
                  >
                    {goal}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Preload Starter Habits */}
          <div className="p-3.5 rounded-2xl bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)] flex items-start gap-3">
            <input
              type="checkbox"
              id="starters"
              checked={addStarters}
              onChange={(e) => setAddStarters(e.target.checked)}
              className="w-4 h-4 rounded text-[#7C5CFC] focus:ring-[#7C5CFC] mt-0.5 cursor-pointer"
            />
            <label htmlFor="starters" className="text-xs cursor-pointer">
              <span className="font-semibold text-[var(--text-primary)] block">
                Initialize with 3 Proven High-Performance Routines
              </span>
              <span className="text-[11px] text-[var(--text-secondary)] block mt-0.5">
                Includes Deep Focus, Reading, and Physical Training.
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[44px] px-5 py-3 rounded-xl bg-gradient-to-r from-[#7C5CFC] via-[#6848F2] to-[#36C5F0] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-xl shadow-[#7C5CFC]/25 hover:brightness-110 active:scale-95 transition disabled:opacity-50"
          >
            <span>{submitting ? 'Setting up Command Station...' : 'Launch Command Center'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
