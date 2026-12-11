import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ListTodo, Check, Plus, ArrowRight, Pin } from 'lucide-react';
import { useTasks } from '../../context/TaskContext';
import { useAuth } from '../../context/AuthContext';
import { formatDateKey } from '../../utils/date';
import { TaskPriority } from '../../types';

interface TodayTasksCardProps {
  onPinLimitReached?: () => void;
}

export const TodayTasksCard: React.FC<TodayTasksCardProps> = ({ onPinLimitReached }) => {
  const { tasks, toggleComplete, addTask } = useTasks();
  const { userSettings, toggleNonNegotiable } = useAuth();
  const [quickTitle, setQuickTitle] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const todayKey = formatDateKey(new Date());

  const pinnedTaskIds = useMemo(() => {
    const saved = userSettings?.nonNegotiables;
    if (!saved || saved.dateKey !== todayKey) return [] as string[];
    return saved.taskIds || [];
  }, [userSettings?.nonNegotiables, todayKey]);

  // Filter tasks due today, overdue, or urgent/high pending
  const todayTasks = useMemo(
    () =>
      tasks.filter(
        (t) =>
          t.dueDate === todayKey ||
          (!t.completed && t.dueDate && t.dueDate < todayKey) ||
          (!t.completed && (t.priority === 'urgent' || t.priority === 'high'))
      ),
    [tasks, todayKey]
  );

  // Incomplete tasks prioritized at top (Non-Negotiables first, then overdue/priority)
  const pendingTasks = useMemo(() => {
    const pWeight: Record<TaskPriority, number> = { urgent: 4, high: 3, medium: 2, low: 1 };
    return todayTasks
      .filter((t) => !t.completed)
      .sort((a, b) => {
        const aPinned = pinnedTaskIds.includes(a.id) ? 1 : 0;
        const bPinned = pinnedTaskIds.includes(b.id) ? 1 : 0;
        if (aPinned !== bPinned) return bPinned - aPinned;

        const aLate = a.dueDate && a.dueDate < todayKey ? 1 : 0;
        const bLate = b.dueDate && b.dueDate < todayKey ? 1 : 0;
        if (aLate !== bLate) return bLate - aLate;

        return pWeight[b.priority] - pWeight[a.priority];
      });
  }, [todayTasks, pinnedTaskIds, todayKey]);

  const completedTodayCount = todayTasks.filter((t) => t.completed).length;

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim() || isAdding) return;
    setIsAdding(true);
    try {
      await addTask({
        title: quickTitle.trim(),
        dueDate: todayKey,
        priority: 'high',
        category: 'Projects',
      });
      setQuickTitle('');
    } finally {
      setIsAdding(false);
    }
  };

  const handleTogglePin = async (taskId: string) => {
    const res = await toggleNonNegotiable('task', taskId, todayKey);
    if (!res.ok && res.reason === 'limit_reached' && onPinLimitReached) {
      onPinLimitReached();
    }
  };

  const priorityBadge: Record<TaskPriority, { color: string; label: string }> = {
    urgent: { color: 'text-[var(--accent-danger-text)] bg-rose-500/15 border-rose-500/35', label: 'URGENT' },
    high: { color: 'text-[var(--accent-warning-text)] bg-amber-500/15 border-amber-500/35', label: 'HIGH' },
    medium: { color: 'text-[var(--accent-cyan-text)] bg-[#36C5F0]/15 border-[#36C5F0]/35', label: 'MED' },
    low: { color: 'text-[var(--text-secondary)] bg-[var(--bg-surface-muted)] border-[var(--border-subtle)]', label: 'LOW' },
  };

  return (
    <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-4 space-y-3 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-[#7C5CFC]/15 flex items-center justify-center text-[var(--accent-primary-text)] shrink-0">
            <ListTodo className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs font-bold text-[var(--text-primary)] truncate">
              Today&apos;s Action Tasks
            </h3>
            <p className="text-[10px] text-[var(--text-secondary)] font-mono-num">
              {pendingTasks.length} pending closure · {completedTodayCount} done
            </p>
          </div>
        </div>

        <Link
          to="/tasks"
          className="text-[11px] font-mono text-[var(--accent-cyan-text)] hover:underline flex items-center gap-1 whitespace-nowrap shrink-0"
        >
          <span>All Tasks</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      {/* Quick Add Form */}
      <form onSubmit={handleQuickAdd} className="flex items-center gap-1.5">
        <input
          type="text"
          value={quickTitle}
          onChange={(e) => setQuickTitle(e.target.value)}
          placeholder="Quick add task for today..."
          className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-strong)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#7C5CFC]"
        />
        <button
          type="submit"
          disabled={!quickTitle.trim() || isAdding}
          className="p-1.5 rounded-xl bg-[#7C5CFC]/15 text-[var(--accent-primary-text)] hover:bg-[#7C5CFC]/25 border border-[#7C5CFC]/35 transition disabled:opacity-40 shrink-0"
          title="Add task"
          aria-label="Quick add task"
        >
          <Plus className="w-4 h-4" />
        </button>
      </form>

      {/* Incomplete Open Loops First */}
      {pendingTasks.length === 0 ? (
        <div className="py-4 px-3 text-center rounded-xl bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)] space-y-1">
          <p className="text-xs font-medium text-[var(--text-primary)]">
            {completedTodayCount > 0
              ? `All ${completedTodayCount} today tasks locked in!`
              : 'No priority tasks pending for today.'}
          </p>
          <Link
            to="/tasks"
            className="text-[11px] font-semibold text-[var(--accent-primary-text)] hover:underline inline-block"
          >
            + Create a mission task
          </Link>
        </div>
      ) : (
        <div className="space-y-1.5 max-h-60 overflow-y-auto pr-0.5">
          {pendingTasks.slice(0, 6).map((task) => {
            const badge = priorityBadge[task.priority] || priorityBadge.medium;
            const isPinned = pinnedTaskIds.includes(task.id);
            return (
              <div
                key={task.id}
                className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border transition group ${
                  isPinned
                    ? 'bg-[var(--bg-surface-muted)] border-[#7C5CFC]/50'
                    : 'bg-[var(--bg-surface-muted)] border-[var(--border-strong)] hover:border-[#7C5CFC]/45'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => toggleComplete(task.id)}
                    className="w-4 h-4 rounded border border-[var(--border-strong)] bg-[var(--bg-input)] hover:border-[#35D49A] flex items-center justify-center shrink-0 transition"
                    title="Mark completed"
                    aria-label={`Mark ${task.title} completed`}
                  />
                  <div className="min-w-0">
                    <span className="text-xs font-semibold text-[var(--text-primary)] truncate block">
                      {task.title}
                    </span>
                    <span className="text-[10px] font-medium text-[var(--accent-warning-text)]">
                      {isPinned ? 'Non-Negotiable' : 'Pending Closure'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleTogglePin(task.id)}
                    className={`p-1 rounded-lg border transition ${
                      isPinned
                        ? 'bg-[#7C5CFC]/15 border-[#7C5CFC]/45 text-[var(--accent-primary-text)]'
                        : 'border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                    title={isPinned ? 'Unpin Non-Negotiable' : "Pin as Today's Non-Negotiable"}
                    aria-label={isPinned ? `Unpin ${task.title}` : `Pin ${task.title}`}
                  >
                    <Pin className="w-3 h-3" />
                  </button>

                  <span
                    className={`text-[9px] font-mono px-1.5 py-0.5 rounded border whitespace-nowrap shrink-0 ${badge.color}`}
                  >
                    {badge.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
