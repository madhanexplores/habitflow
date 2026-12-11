import React, { useMemo } from 'react';
import {
  Activity,
  CheckCircle2,
  Lightbulb,
  PlayCircle,
  BookOpen,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { Habit, HabitCompletion, Note, Idea } from '../../types';

interface DashboardRecentActivityProps {
  habits: Habit[];
  completions: HabitCompletion[];
  notes: Note[];
  ideas: Idea[];
}

interface ActivityEvent {
  id: string;
  type: 'habit_completed' | 'idea_created' | 'idea_in_progress' | 'idea_completed' | 'note_saved';
  title: string;
  subtitle: string;
  timestamp: string; // ISO string
  icon: React.ElementType;
  color: string;
  badge: string;
}

export const DashboardRecentActivity: React.FC<DashboardRecentActivityProps> = ({
  habits,
  completions,
  notes,
  ideas,
}) => {
  const events = useMemo<ActivityEvent[]>(() => {
    const list: ActivityEvent[] = [];

    // 1. Habit completions
    completions.forEach((c) => {
      if (c.status === 'completed' && c.completedAt) {
        const habit = habits.find((h) => h.id === c.habitId);
        list.push({
          id: `comp_${c.id}`,
          type: 'habit_completed',
          title: habit ? `Habit Completed: ${habit.title}` : 'Scheduled Habit Executed',
          subtitle: `Logged on ${c.dateKey} · ${habit?.category || 'Habit'}`,
          timestamp: c.completedAt,
          icon: CheckCircle2,
          color: 'text-[#35D49A]',
          badge: 'bg-[#35D49A]/15 text-[#35D49A] border-[#35D49A]/30',
        });
      }
    });

    // 2. Ideas events
    ideas.forEach((idea) => {
      // Created
      list.push({
        id: `idea_new_${idea.id}`,
        type: 'idea_created',
        title: `New Idea Captured: ${idea.title}`,
        subtitle: `Categorized under ${idea.category} · Priority: ${idea.priority}`,
        timestamp: idea.createdAt,
        icon: Lightbulb,
        color: 'text-[#36C5F0]',
        badge: 'bg-[#36C5F0]/15 text-[#36C5F0] border-[#36C5F0]/30',
      });

      // In Progress
      if (idea.startedAt) {
        list.push({
          id: `idea_prog_${idea.id}`,
          type: 'idea_in_progress',
          title: `Idea in Production: ${idea.title}`,
          subtitle: `Active in workflow · ${idea.category}`,
          timestamp: idea.startedAt,
          icon: PlayCircle,
          color: 'text-[#7C5CFC]',
          badge: 'bg-[#7C5CFC]/15 text-[#7C5CFC] border-[#7C5CFC]/30',
        });
      }

      // Completed
      if (idea.completedAt) {
        list.push({
          id: `idea_done_${idea.id}`,
          type: 'idea_completed',
          title: `Idea Completed & Shipped: ${idea.title}`,
          subtitle: `Finished · Ready for publication & distribution`,
          timestamp: idea.completedAt,
          icon: CheckCircle2,
          color: 'text-[#35D49A]',
          badge: 'bg-[#35D49A]/15 text-[#35D49A] border-[#35D49A]/30',
        });
      }
    });

    // 3. Notes events
    notes.forEach((n) => {
      list.push({
        id: `note_${n.id}`,
        type: 'note_saved',
        title: `Daily Note Updated: ${n.title}`,
        subtitle: `Reflected on ${n.dateKey} · ${n.category}`,
        timestamp: n.updatedAt || n.createdAt,
        icon: BookOpen,
        color: 'text-amber-400',
        badge: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
      });
    });

    // Sort descending by timestamp
    list.sort((a, b) => b.timestamp.localeCompare(a.timestamp));

    return list.slice(0, 7);
  }, [habits, completions, notes, ideas]);

  return (
    <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5 space-y-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-[var(--accent-cyan-text)] shrink-0" />
          <h3 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
            Live Productivity Activity
          </h3>
        </div>
        <span className="text-[10px] font-mono text-[var(--text-muted)] whitespace-nowrap">
          Real-time stream
        </span>
      </div>

      {events.length === 0 ? (
        <div className="py-6 text-center text-[var(--text-secondary)] text-xs">
          No recent activity recorded yet. Complete habits or add ideas to see your feed.
        </div>
      ) : (
        <div className="space-y-3">
          {events.map((evt) => {
            const IconComp = evt.icon;
            const timeAgo = formatEventTime(evt.timestamp);

            return (
              <div
                key={evt.id}
                className="flex items-start gap-3 p-2.5 rounded-xl bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition"
              >
                <div className={`p-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] shrink-0 ${evt.color}`}>
                  <IconComp className="w-4 h-4" />
                </div>

                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                      {evt.title}
                    </p>
                    <span className="text-[10px] font-mono-num text-[var(--text-muted)] shrink-0">
                      {timeAgo}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] truncate">
                    {evt.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

function formatEventTime(isoString: string): string {
  try {
    const diffMs = Date.now() - new Date(isoString).getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    return new Date(isoString).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return 'Recent';
  }
}
