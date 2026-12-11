import React, { useState } from 'react';
import {
  Check,
  Flame,
  MoreVertical,
  Edit2,
  Archive,
  Trash2,
  Pause,
  Play,
  Clock,
  Pin,
  Target,
  Dumbbell,
  BookOpen,
  Code2,
  Video,
  Heart,
  Briefcase,
  GraduationCap,
  Brain,
  Droplets,
  Coffee,
  Moon,
  Sun,
  Bike,
  Music,
  Sparkles,
  Shield,
  Zap,
  Smile,
  Activity,
  Footprints,
  Pencil,
  Apple,
} from 'lucide-react';
import { Habit, HabitCompletion } from '../../types';
import { calculateHabitStreak } from '../../utils/date';
import { ConfirmDialog } from '../common/ConfirmDialog';

interface HabitCardProps {
  habit: Habit;
  completion?: HabitCompletion;
  allCompletions: HabitCompletion[];
  dateKey: string;
  onToggle: (habit: Habit) => void;
  onUpdateProgress?: (habit: Habit, value: number) => void;
  onEdit: (habit: Habit) => void;
  onArchive: (habitId: string, current: boolean) => void;
  onPause: (habitId: string, current: boolean) => void;
  onDelete: (habitId: string) => void;
  isPinnedNonNegotiable?: boolean;
  onToggleNonNegotiable?: (habitId: string) => void;
}

export const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  target: Target,
  dumbbell: Dumbbell,
  activity: Activity,
  book: BookOpen,
  code: Code2,
  brain: Brain,
  droplets: Droplets,
  flame: Flame,
  heart: Heart,
  coffee: Coffee,
  sun: Sun,
  moon: Moon,
  video: Video,
  briefcase: Briefcase,
  graduation: GraduationCap,
  pencil: Pencil,
  bike: Bike,
  footprints: Footprints,
  music: Music,
  sparkles: Sparkles,
  shield: Shield,
  zap: Zap,
  smile: Smile,
  apple: Apple,
};

const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const HabitCard: React.FC<HabitCardProps> = ({
  habit,
  completion,
  allCompletions,
  dateKey,
  onToggle,
  onEdit,
  onArchive,
  onPause,
  onDelete,
  isPinnedNonNegotiable = false,
  onToggleNonNegotiable,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const IconComponent = ICON_MAP[habit.icon] || Target;
  const isCompleted = completion?.status === 'completed';

  const stats = calculateHabitStreak(habit, allCompletions);

  // Friendly schedule string
  let scheduleText = 'Daily';
  if (habit.frequency === 'custom_days' && habit.selectedWeekdays) {
    if (habit.selectedWeekdays.length === 7) {
      scheduleText = 'Daily';
    } else {
      scheduleText = habit.selectedWeekdays
        .map((d) => WEEKDAY_NAMES[d])
        .join(', ');
    }
  } else if (habit.frequency === 'weekly_target') {
    scheduleText = 'Flexible Weekly';
  }

  return (
    <div
      className={`relative rounded-2xl bg-[var(--bg-card)] border transition-all duration-200 ${
        menuOpen ? 'z-30' : 'z-0'
      } ${
        isCompleted
          ? 'border-[#35D49A]/40 bg-[#35D49A]/5 shadow-sm'
          : isPinnedNonNegotiable
          ? 'border-[#7C5CFC]/60 ring-1 ring-[#7C5CFC]/20 shadow-md shadow-[#7C5CFC]/10'
          : 'border-[var(--border-strong)] hover:border-[#7C5CFC]/45 shadow-sm'
      } ${habit.isPaused ? 'opacity-60' : ''}`}
    >
      <div className="p-3.5 sm:p-5 flex items-center justify-between gap-2.5 sm:gap-4">
        {/* Left: Icon + Title & Clean Subtitle */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {/* Distinct Custom Icon */}
          <div
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 shadow-sm transition-transform"
            style={{
              backgroundColor: isCompleted ? '#35D49A20' : `${habit.color}20`,
              borderColor: isCompleted ? '#35D49A60' : `${habit.color}45`,
              borderWidth: '1.5px',
              color: isCompleted ? '#16A34A' : habit.color,
            }}
          >
            <IconComponent className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>

          {/* Name & Metadata */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h4
                className={`text-sm sm:text-base font-bold tracking-tight truncate transition-colors ${
                  isCompleted
                    ? 'text-[var(--text-primary)] line-through decoration-[#35D49A]/60 opacity-80'
                    : 'text-[var(--text-primary)]'
                }`}
              >
                {habit.title}
              </h4>
              {!isCompleted && !habit.isPaused && !habit.isArchived && (
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-semibold whitespace-nowrap ${
                    isPinnedNonNegotiable
                      ? 'bg-[#7C5CFC]/15 text-[var(--accent-primary-text)] border border-[#7C5CFC]/35'
                      : 'bg-amber-500/12 text-[var(--accent-warning-text)] border border-amber-500/25'
                  }`}
                >
                  {isPinnedNonNegotiable ? 'Non-Negotiable' : 'Pending Closure'}
                </span>
              )}
            </div>

            <div className="flex items-center flex-wrap gap-x-1.5 gap-y-0.5 text-[11px] sm:text-xs text-[var(--text-secondary)] mt-0.5">
              <span className="font-medium truncate max-w-[110px] sm:max-w-none">{habit.category}</span>
              <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
              <span className="truncate max-w-[100px] sm:max-w-none">{scheduleText}</span>
              {habit.reminderEnabled && habit.reminderTime && (
                <>
                  <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                  <span className="flex items-center gap-1 font-mono text-[10px] sm:text-[11px] text-[var(--accent-warning-text)]">
                    <Clock className="w-3 h-3" />
                    {habit.reminderTime}
                  </span>
                </>
              )}
              {habit.isPaused && (
                <>
                  <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                  <span className="text-[var(--accent-warning-text)] font-mono text-[10px] font-bold">PAUSED</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right: Pin + Streak + Clean Complete Button */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Non-Negotiable Pin Toggle */}
          {onToggleNonNegotiable && !isCompleted && !habit.isPaused && !habit.isArchived && (
            <button
              type="button"
              onClick={() => onToggleNonNegotiable(habit.id)}
              className={`min-h-[38px] min-w-[38px] p-2 rounded-xl border flex items-center justify-center transition ${
                isPinnedNonNegotiable
                  ? 'bg-[#7C5CFC]/15 border-[#7C5CFC]/45 text-[var(--accent-primary-text)]'
                  : 'bg-[var(--bg-secondary)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[#7C5CFC]/40'
              }`}
              title={isPinnedNonNegotiable ? 'Unpin Non-Negotiable' : "Pin as Today's Non-Negotiable"}
              aria-label={isPinnedNonNegotiable ? `Unpin ${habit.title}` : `Pin ${habit.title} as Non-Negotiable`}
            >
              <Pin className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Streak Counter */}
          <div
            className="flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)]"
            title={`Current Streak: ${stats.currentStreak} days (Best: ${stats.longestStreak} days)`}
          >
            <Flame className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--accent-warning-text)]" />
            <span className="text-[11px] sm:text-xs font-mono-num font-bold text-[var(--accent-warning-text)] whitespace-nowrap">
              {stats.currentStreak}d
            </span>
          </div>

          {/* Single Touch Complete Button */}
          <button
            type="button"
            onClick={() => onToggle(habit)}
            className={`min-h-[40px] sm:min-h-[44px] min-w-[40px] sm:min-w-[44px] px-2.5 sm:px-4 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition active:scale-95 shadow-sm ${
              isCompleted
                ? 'bg-[#35D49A] text-[#080B12] hover:brightness-105'
                : 'bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:border-[#35D49A]/50 border border-[var(--border-subtle)] hover:text-[var(--accent-success-text)]'
            }`}
            aria-label={isCompleted ? `Mark ${habit.title} incomplete` : `Mark ${habit.title} complete`}
          >
            <div
              className={`w-5 h-5 rounded-md flex items-center justify-center border transition ${
                isCompleted
                  ? 'border-[#080B12] bg-[#080B12] text-[#35D49A]'
                  : 'border-[var(--border-strong)] bg-transparent'
              }`}
            >
              {isCompleted && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            </div>
            <span className="hidden sm:inline font-bold">
              {isCompleted ? 'Done' : 'Complete'}
            </span>
          </button>

          {/* Overflow Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setMenuOpen((prev) => !prev);
              }}
              className="min-h-[40px] sm:min-h-[44px] min-w-[34px] sm:min-w-[36px] flex items-center justify-center p-1.5 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-surface)] transition"
              aria-label="Habit options"
              aria-expanded={menuOpen}
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={(e) => {
                    e.stopPropagation();
                    setMenuOpen(false);
                  }}
                />
                <div className="absolute right-0 top-11 z-50 w-48 rounded-xl bg-[var(--bg-card)] border border-[var(--border-strong)] shadow-2xl py-1 text-xs">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setMenuOpen(false);
                      onEdit(habit);
                    }}
                    className="w-full min-h-[40px] flex items-center gap-2.5 px-3 py-2.5 text-left text-[var(--text-primary)] hover:bg-[var(--hover-surface)] transition"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit Habit</span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setMenuOpen(false);
                      onPause(habit.id, habit.isPaused);
                    }}
                    className="w-full min-h-[40px] flex items-center gap-2.5 px-3 py-2.5 text-left text-[var(--text-primary)] hover:bg-[var(--hover-surface)] transition"
                  >
                    {habit.isPaused ? (
                      <>
                        <Play className="w-3.5 h-3.5 text-[var(--accent-success-text)]" />
                        <span>Resume Habit</span>
                      </>
                    ) : (
                      <>
                        <Pause className="w-3.5 h-3.5 text-[var(--accent-warning-text)]" />
                        <span>Pause Habit</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setMenuOpen(false);
                      onArchive(habit.id, habit.isArchived);
                    }}
                    className="w-full min-h-[40px] flex items-center gap-2.5 px-3 py-2.5 text-left text-[var(--text-primary)] hover:bg-[var(--hover-surface)] transition"
                  >
                    <Archive className="w-3.5 h-3.5" />
                    <span>{habit.isArchived ? 'Unarchive' : 'Archive Habit'}</span>
                  </button>

                  <div className="my-1 border-t border-[var(--border-subtle)]" />

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setMenuOpen(false);
                      setShowDeleteConfirm(true);
                    }}
                    className="w-full min-h-[40px] flex items-center gap-2.5 px-3 py-2.5 text-left text-[var(--accent-danger-text)] hover:bg-rose-500/10 transition font-medium"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Habit</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={() => onDelete(habit.id)}
        title="Delete Habit"
        message={`Are you sure you want to permanently delete "${habit.title}"?`}
        confirmLabel="Delete Habit"
      />
    </div>
  );
};
