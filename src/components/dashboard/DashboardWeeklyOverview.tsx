import React, { useMemo } from 'react';
import { format, subDays, startOfWeek } from 'date-fns';
import {
  TrendingUp,
  CheckCircle2,
  Lightbulb,
  Zap,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Habit, HabitCompletion, Idea } from '../../types';
import { formatDateKey } from '../../utils/date';

interface DashboardWeeklyOverviewProps {
  habits: Habit[];
  completions: HabitCompletion[];
  ideas: Idea[];
}

export const DashboardWeeklyOverview: React.FC<DashboardWeeklyOverviewProps> = ({
  habits,
  completions,
  ideas,
}) => {
  const chartData = useMemo(() => {
    const today = new Date();
    const data = [];

    for (let i = 6; i >= 0; i--) {
      const d = subDays(today, i);
      const dateKey = formatDateKey(d);
      const dayLabel = format(d, 'EEE');

      // Habits completed on this date
      const habitCompletions = completions.filter(
        (c) => c.dateKey === dateKey && c.status === 'completed'
      ).length;

      // Ideas completed on this date
      const ideasDone = ideas.filter((idea) => {
        if (idea.status !== 'completed' || !idea.completedAt) return false;
        return idea.completedAt.startsWith(dateKey);
      }).length;

      data.push({
        day: dayLabel,
        dateKey,
        habits: habitCompletions,
        ideas: ideasDone,
      });
    }

    return data;
  }, [completions, ideas]);

  const totalHabitsShippedThisWeek = chartData.reduce((acc, curr) => acc + curr.habits, 0);
  const totalIdeasShippedThisWeek = chartData.reduce((acc, curr) => acc + curr.ideas, 0);

  return (
    <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5 space-y-4 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-[var(--accent-primary-text)] shrink-0" />
          <h3 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
            Weekly Execution Overview
          </h3>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono-num">
          <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#35D49A]" />
            <span>Habits: <strong className="text-[var(--text-primary)]">{totalHabitsShippedThisWeek}</strong></span>
          </span>
          <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#7C5CFC]" />
            <span>Ideas: <strong className="text-[var(--text-primary)]">{totalIdeasShippedThisWeek}</strong></span>
          </span>
        </div>
      </div>

      <div className="h-56 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
            <XAxis
              dataKey="day"
              stroke="var(--text-muted)"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: 'var(--border-strong)' }}
            />
            <YAxis
              stroke="var(--text-muted)"
              fontSize={11}
              allowDecimals={false}
              tickLine={false}
              axisLine={{ stroke: 'var(--border-strong)' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
                borderRadius: '12px',
                fontSize: '12px',
              }}
              cursor={{ fill: 'rgba(124, 92, 252, 0.08)' }}
            />
            <Legend
              wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }}
              iconType="circle"
              iconSize={8}
            />
            <Bar dataKey="habits" name="Habits Executed" fill="#35D49A" radius={[4, 4, 0, 0]} />
            <Bar dataKey="ideas" name="Ideas Completed" fill="#7C5CFC" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="p-3 rounded-xl bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)] text-[11px] text-[var(--text-secondary)] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Zap className="w-3.5 h-3.5 text-[var(--accent-warning-text)] shrink-0" />
          <span>
            Weekly Productivity Summary: <strong className="text-[var(--text-primary)]">{totalHabitsShippedThisWeek + totalIdeasShippedThisWeek}</strong> total achievements completed across your habits and ideas pipelines.
          </span>
        </div>
      </div>
    </div>
  );
};
