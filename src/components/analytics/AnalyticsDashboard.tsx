import React, { useState, useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  Flame,
  Award,
  Clock,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Lightbulb,
  Sparkles,
  Zap,
  BarChart2,
  PieChart as PieIcon,
  Layers,
  Compass,
} from 'lucide-react';
import {
  format,
  subDays,
  parseISO,
  isValid,
  isWithinInterval,
  differenceInDays,
  differenceInHours,
  startOfDay,
  endOfDay,
  eachDayOfInterval,
} from 'date-fns';
import { Habit, HabitCompletion, Idea } from '../../types';
import { computeAnalytics } from '../../services/analytics';
import { useIdeas } from '../../context/IdeaContext';
import { formatDateKey } from '../../utils/date';

interface AnalyticsDashboardProps {
  habits: Habit[];
  completions: HabitCompletion[];
}

const CATEGORY_COLORS = [
  '#7C5CFC',
  '#36C5F0',
  '#35D49A',
  '#FFB454',
  '#F43F5E',
  '#A855F7',
  '#14B8A6',
  '#EC4899',
  '#3B82F6',
  '#84CC16',
];

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  habits,
  completions,
}) => {
  const { ideas } = useIdeas();

  const [rangeMode, setRangeMode] = useState<'7' | '30' | '90' | 'custom'>('30');
  const [customStartDate, setCustomStartDate] = useState(
    formatDateKey(subDays(new Date(), 14))
  );
  const [customEndDate, setCustomEndDate] = useState(formatDateKey(new Date()));

  // Determine effective day count
  const effectiveDays = useMemo(() => {
    if (rangeMode === '7') return 7;
    if (rangeMode === '30') return 30;
    if (rangeMode === '90') return 90;
    const start = parseISO(customStartDate);
    const end = parseISO(customEndDate);
    if (!isValid(start) || !isValid(end)) return 30;
    const diff = Math.abs(differenceInDays(end, start)) + 1;
    return Math.min(Math.max(diff, 1), 180);
  }, [rangeMode, customStartDate, customEndDate]);

  // Compute habit analytics
  const habitAnalytics = useMemo(() => {
    return computeAnalytics(habits, completions, effectiveDays);
  }, [habits, completions, effectiveDays]);

  // Date range interval
  const dateInterval = useMemo(() => {
    const now = new Date();
    if (rangeMode === 'custom') {
      const parsedStart = parseISO(customStartDate);
      const parsedEnd = parseISO(customEndDate);
      const rawStart = isValid(parsedStart) ? startOfDay(parsedStart) : startOfDay(subDays(now, 14));
      const rawEnd = isValid(parsedEnd) ? endOfDay(parsedEnd) : endOfDay(now);
      return rawStart <= rawEnd
        ? { start: rawStart, end: rawEnd }
        : { start: startOfDay(rawEnd), end: endOfDay(rawStart) };
    }
    const end = endOfDay(now);
    const start = startOfDay(subDays(end, effectiveDays - 1));
    return { start, end };
  }, [rangeMode, effectiveDays, customStartDate, customEndDate]);

  // Ideas Analytics
  const ideasAnalytics = useMemo(() => {
    const totalIdeas = ideas.length;
    const inbox = ideas.filter((i) => i.status === 'inbox').length;
    const toProcess = ideas.filter((i) => i.status === 'to_process').length;
    const inProgress = ideas.filter((i) => i.status === 'in_progress').length;
    const completed = ideas.filter((i) => i.status === 'completed').length;
    const archived = ideas.filter((i) => i.status === 'archived').length;

    // Filter ideas within date range
    const ideasInPeriod = ideas.filter((idea) => {
      try {
        const cDate = parseISO(idea.createdAt);
        return isWithinInterval(cDate, dateInterval);
      } catch {
        return false;
      }
    });

    const completedInPeriod = ideas.filter((idea) => {
      if (idea.status !== 'completed' || !idea.completedAt) return false;
      try {
        const compDate = parseISO(idea.completedAt);
        return isWithinInterval(compDate, dateInterval);
      } catch {
        return false;
      }
    });

    // Average time to completion in days
    const completedWithTimes = ideas.filter((i) => i.completedAt && i.createdAt);
    let avgDaysToComplete: number | null = null;
    if (completedWithTimes.length > 0) {
      const totalHours = completedWithTimes.reduce((acc, i) => {
        try {
          const start = parseISO(i.createdAt);
          const finish = parseISO(i.completedAt!);
          const diffHours = Math.max(0, differenceInHours(finish, start));
          return acc + diffHours;
        } catch {
          return acc;
        }
      }, 0);
      avgDaysToComplete = Number((totalHours / completedWithTimes.length / 24).toFixed(1));
    }

    // Category breakdown
    const categoryCount: Record<string, number> = {};
    ideas.forEach((i) => {
      categoryCount[i.category] = (categoryCount[i.category] || 0) + 1;
    });

    const categoryDistribution = Object.entries(categoryCount)
      .map(([name, count]) => ({
        name,
        count,
        percentage: totalIdeas > 0 ? Math.round((count / totalIdeas) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);

    return {
      totalIdeas,
      inbox,
      toProcess,
      inProgress,
      completed,
      archived,
      createdInPeriod: ideasInPeriod.length,
      completedInPeriod: completedInPeriod.length,
      avgDaysToComplete,
      categoryDistribution,
    };
  }, [ideas, dateInterval]);

  // Multi-stream Daily Execution Chart Data
  const multiStreamChartData = useMemo(() => {
    try {
      const days = eachDayOfInterval(dateInterval);
      return days.map((day) => {
        const dayKey = formatDateKey(day);
        const displayDate = format(day, effectiveDays <= 14 ? 'EEE d' : 'MMM d');

        // Habit completions on day
        const habitDoneCount = completions.filter(
          (c) => c.dateKey === dayKey && c.status === 'completed'
        ).length;

        // Ideas created on day
        const ideasCreated = ideas.filter((idea) => {
          try {
            return formatDateKey(parseISO(idea.createdAt)) === dayKey;
          } catch {
            return false;
          }
        }).length;

        // Ideas completed on day
        const ideasCompleted = ideas.filter((idea) => {
          if (!idea.completedAt) return false;
          try {
            return formatDateKey(parseISO(idea.completedAt)) === dayKey;
          } catch {
            return false;
          }
        }).length;

        return {
          date: dayKey,
          displayDate,
          habits: habitDoneCount,
          ideasCreated,
          ideasCompleted,
        };
      });
    } catch {
      return [];
    }
  }, [dateInterval, effectiveDays, completions, ideas]);

  // Derived personal productivity insights
  const productivityInsights = useMemo(() => {
    const list: { title: string; desc: string; type: 'success' | 'info' | 'highlight' }[] = [];

    // Consistency insight
    if (habitAnalytics.averageRate >= 75) {
      list.push({
        title: 'High Habit Discipline',
        desc: `You maintained a ${habitAnalytics.averageRate}% completion rate across ${effectiveDays} days, demonstrating excellent discipline.`,
        type: 'success',
      });
    } else {
      list.push({
        title: 'Habit Consistency Opportunity',
        desc: `Current completion rate is ${habitAnalytics.averageRate}%. Prioritizing your top 2 routines first thing in the morning will rapidly raise consistency.`,
        type: 'info',
      });
    }

    // Top Category insight
    if (ideasAnalytics.categoryDistribution.length > 0) {
      const topCat = ideasAnalytics.categoryDistribution[0];
      list.push({
        title: `Creative Focus: ${topCat.name}`,
        desc: `${topCat.name} represents ${topCat.percentage}% of all captured notebook ideas (${topCat.count} concepts).`,
        type: 'highlight',
      });
    }

    // Velocity insight
    if (ideasAnalytics.completedInPeriod > 0) {
      list.push({
        title: 'Active Execution Pipeline',
        desc: `You completed ${ideasAnalytics.completedInPeriod} idea concepts in this window, with an average turnaround of ${ideasAnalytics.avgDaysToComplete ?? 1} days from idea to finish.`,
        type: 'success',
      });
    } else if (ideasAnalytics.inProgress > 0) {
      list.push({
        title: 'Work In Progress',
        desc: `You currently have ${ideasAnalytics.inProgress} ideas actively in progress. Converting 1-2 to Completed this week will boost your throughput!`,
        type: 'info',
      });
    }

    return list;
  }, [habitAnalytics, ideasAnalytics, effectiveDays]);

  return (
    <div className="space-y-6">
      {/* Header & Range Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)]">
        <div>
          <div className="flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-[#36C5F0]" />
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              Telemetry & Productivity Analytics
            </h2>
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Real-time multi-dimensional tracking of habits, ideas, and execution velocity
          </p>
        </div>

        {/* Range Buttons & Custom Selector */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-[var(--bg-secondary)] rounded-xl border border-[var(--border-subtle)]">
            {(['7', '30', '90'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRangeMode(r)}
                className={`min-h-[34px] px-3 py-1 text-xs font-semibold rounded-lg transition ${
                  rangeMode === r
                    ? 'bg-[#7C5CFC] text-white shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-white'
                }`}
              >
                {r} Days
              </button>
            ))}
            <button
              onClick={() => setRangeMode('custom')}
              className={`min-h-[34px] px-3 py-1 text-xs font-semibold rounded-lg transition flex items-center gap-1 ${
                rangeMode === 'custom'
                  ? 'bg-[#7C5CFC] text-white shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-white'
              }`}
            >
              <Calendar className="w-3 h-3" />
              <span>Custom</span>
            </button>
          </div>

          {rangeMode === 'custom' && (
            <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[var(--bg-secondary)] rounded-xl border border-[var(--border-subtle)] text-xs font-mono">
              <input
                type="date"
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
                className="bg-transparent text-[var(--text-primary)] border-none text-xs px-2 py-1 outline-none"
              />
              <span className="text-slate-500">to</span>
              <input
                type="date"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                className="bg-transparent text-[var(--text-primary)] border-none text-xs px-2 py-1 outline-none"
              />
            </div>
          )}
        </div>
      </div>

      {/* Top 4 KPI Cards Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Habit Completion Rate with Delta */}
        <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-1">
          <span className="text-xs text-[var(--text-secondary)]">Habit Consistency</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold font-mono-num text-[#35D49A]">
              {habitAnalytics.averageRate}%
            </span>
            <div
              className={`flex items-center text-xs font-semibold font-mono ${
                habitAnalytics.rateDelta >= 0 ? 'text-[#35D49A]' : 'text-rose-400'
              }`}
            >
              {habitAnalytics.rateDelta >= 0 ? (
                <TrendingUp className="w-3.5 h-3.5 mr-0.5" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5 mr-0.5" />
              )}
              {habitAnalytics.rateDelta >= 0
                ? `+${habitAnalytics.rateDelta}%`
                : `${habitAnalytics.rateDelta}%`}
            </div>
          </div>
          <span className="text-[10px] text-[var(--text-secondary)] block">
            vs previous {effectiveDays}d ({habitAnalytics.previousPeriodRate}%)
          </span>
        </div>

        {/* Sessions Completed */}
        <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-1">
          <span className="text-xs text-[var(--text-secondary)]">Routines Executed</span>
          <p className="text-2xl sm:text-3xl font-extrabold font-mono-num text-[#36C5F0]">
            {habitAnalytics.totalSessionsCompleted}
          </p>
          <span className="text-[10px] text-[var(--text-secondary)] block">
            Across active protocols in period
          </span>
        </div>

        {/* Ideas Completed & In Progress */}
        <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-1">
          <span className="text-xs text-[var(--text-secondary)] flex items-center gap-1">
            <Lightbulb className="w-3.5 h-3.5 text-[#FFB454]" />
            Ideas Completed
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold font-mono-num text-[#FFB454]">
              {ideasAnalytics.completed}
            </span>
            <span className="text-xs text-slate-400 font-mono">
              / {ideasAnalytics.totalIdeas} total
            </span>
          </div>
          <span className="text-[10px] text-[var(--text-secondary)] block">
            {ideasAnalytics.inProgress} in progress · {ideasAnalytics.toProcess} to process
          </span>
        </div>

        {/* Invested Time */}
        <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-1">
          <span className="text-xs text-[var(--text-secondary)] flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-[#7C5CFC]" />
            Time Invested
          </span>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl sm:text-3xl font-extrabold font-mono-num text-[#7C5CFC]">
              {habitAnalytics.totalTimeInvestedMinutes >= 60
                ? `${(habitAnalytics.totalTimeInvestedMinutes / 60).toFixed(1)}h`
                : `${habitAnalytics.totalTimeInvestedMinutes}m`}
            </span>
          </div>
          <span className="text-[10px] text-[var(--text-secondary)] block">
            {ideasAnalytics.avgDaysToComplete !== null
              ? `Avg ${ideasAnalytics.avgDaysToComplete}d idea cycle`
              : 'Focus & workout logged'}
          </span>
        </div>
      </div>

      {/* Combined Multi-Stream Execution Velocity Chart */}
      <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#35D49A]" />
              Combined Productivity Stream (Habits & Ideas Velocity)
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Daily habit completions vs ideas captured vs ideas completed over time
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#36C5F0]" />
              <span className="text-[var(--text-secondary)]">Habits Done</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#7C5CFC]" />
              <span className="text-[var(--text-secondary)]">Ideas Created</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#35D49A]" />
              <span className="text-[var(--text-secondary)]">Ideas Completed</span>
            </div>
          </div>
        </div>

        <div className="h-64 w-full pt-3">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={multiStreamChartData}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="displayDate"
                stroke="#98A2B8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                minTickGap={effectiveDays > 30 ? 25 : 10}
              />
              <YAxis
                stroke="#98A2B8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="rounded-xl bg-[#141B2B] border border-slate-700 p-2.5 text-xs shadow-2xl font-mono space-y-1">
                        <p className="font-semibold text-white">{data.date}</p>
                        <p className="text-[#36C5F0]">Habits Completed: {data.habits}</p>
                        <p className="text-[#7C5CFC]">Ideas Created: {data.ideasCreated}</p>
                        <p className="text-[#35D49A]">Ideas Completed: {data.ideasCompleted}</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="habits" fill="#36C5F0" radius={[4, 4, 0, 0]} maxBarSize={16} />
              <Bar dataKey="ideasCreated" fill="#7C5CFC" radius={[4, 4, 0, 0]} maxBarSize={16} />
              <Bar dataKey="ideasCompleted" fill="#35D49A" radius={[4, 4, 0, 0]} maxBarSize={16} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Ideas Telemetry & Category Distribution Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ideas Pipeline Telemetry */}
        <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-[#FFB454]" />
                Ideas Notebook Telemetry
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">Pipeline stage breakdown</p>
            </div>
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-[#FFB454]/15 text-[#FFB454]">
              {ideasAnalytics.totalIdeas} ideas
            </span>
          </div>

          <div className="space-y-2.5">
            {[
              {
                label: 'Inbox',
                count: ideasAnalytics.inbox,
                color: 'bg-slate-400',
                border: 'border-slate-500/20',
              },
              {
                label: 'To Process',
                count: ideasAnalytics.toProcess,
                color: 'bg-amber-400',
                border: 'border-amber-500/20',
              },
              {
                label: 'In Progress',
                count: ideasAnalytics.inProgress,
                color: 'bg-[#36C5F0]',
                border: 'border-[#36C5F0]/20',
              },
              {
                label: 'Completed',
                count: ideasAnalytics.completed,
                color: 'bg-[#35D49A]',
                border: 'border-[#35D49A]/20',
              },
              {
                label: 'Archived',
                count: ideasAnalytics.archived,
                color: 'bg-purple-400',
                border: 'border-purple-500/20',
              },
            ].map((stage) => {
              const pct =
                ideasAnalytics.totalIdeas > 0
                  ? Math.round((stage.count / ideasAnalytics.totalIdeas) * 100)
                  : 0;
              return (
                <div
                  key={stage.label}
                  className="p-2.5 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${stage.color}`} />
                      <span className="font-medium text-[var(--text-primary)]">
                        {stage.label}
                      </span>
                    </div>
                    <span className="font-mono font-bold text-[var(--text-primary)]">
                      {stage.count}{' '}
                      <span className="text-slate-500 font-normal">({pct}%)</span>
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full ${stage.color} rounded-full transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {ideasAnalytics.avgDaysToComplete !== null && (
            <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
              <span className="text-[var(--text-secondary)]">Avg Execution Cycle</span>
              <span className="font-mono font-bold text-[#35D49A]">
                {ideasAnalytics.avgDaysToComplete} days
              </span>
            </div>
          )}
        </div>

        {/* Ideas Category Distribution */}
        <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
              <PieIcon className="w-4 h-4 text-[#7C5CFC]" />
              Ideas Category Distribution
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Where your creative energy is directed
            </p>
          </div>

          {ideasAnalytics.categoryDistribution.length === 0 ? (
            <div className="py-12 text-center text-xs text-[var(--text-secondary)]">
              No ideas created yet. Open Ideas Notebook to add your first concept!
            </div>
          ) : (
            <div className="space-y-3">
              {ideasAnalytics.categoryDistribution.slice(0, 6).map((cat, idx) => (
                <div key={cat.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--text-primary)] truncate max-w-[160px]">
                      {cat.name}
                    </span>
                    <span className="font-mono-num font-semibold text-[#7C5CFC]">
                      {cat.count} ({cat.percentage}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[var(--bg-secondary)] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${cat.percentage}%`,
                        backgroundColor: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Real Data-Driven Insights */}
        <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#35D49A]" />
              Productivity Insights & Signals
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Derived automatically from your activity
            </p>
          </div>

          <div className="space-y-3">
            {productivityInsights.map((insight, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] space-y-1 text-xs"
              >
                <div className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                  {insight.type === 'success' && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#35D49A]" />
                  )}
                  {insight.type === 'highlight' && (
                    <Compass className="w-3.5 h-3.5 text-[#36C5F0]" />
                  )}
                  {insight.type === 'info' && (
                    <AlertCircle className="w-3.5 h-3.5 text-[#FFB454]" />
                  )}
                  <span>{insight.title}</span>
                </div>
                <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                  {insight.desc}
                </p>
              </div>
            ))}
          </div>

          {habitAnalytics.mostConsistentHabit && (
            <div className="p-3 rounded-xl bg-gradient-to-r from-[#7C5CFC]/10 to-[#36C5F0]/10 border border-[#7C5CFC]/20 text-xs space-y-1">
              <span className="text-[10px] uppercase font-mono text-[#7C5CFC] tracking-wider block font-bold">
                Consistency MVP
              </span>
              <p className="font-semibold text-white">
                {habitAnalytics.mostConsistentHabit.habit.title}
              </p>
              <p className="text-[11px] text-slate-300">
                {habitAnalytics.mostConsistentHabit.stats.completionRate}% adherence with a{' '}
                {habitAnalytics.mostConsistentHabit.stats.currentStreak}-day active streak.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Routine Consistency Ranking */}
      <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Routine Consistency Ranking
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Habit rankings by adherence percentage & active streak length
          </p>
        </div>

        {habitAnalytics.habitPerformances.length === 0 ? (
          <div className="py-12 text-center text-xs text-[var(--text-secondary)]">
            No routines configured.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {habitAnalytics.habitPerformances.map((hp) => (
              <div
                key={hp.habit.id}
                className="flex items-center justify-between p-3.5 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs"
              >
                <div className="flex items-center gap-2.5 truncate">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: hp.habit.color }}
                  />
                  <div className="truncate">
                    <p className="font-semibold text-[var(--text-primary)] truncate">
                      {hp.habit.title}
                    </p>
                    <p className="text-[10px] text-[var(--text-secondary)]">
                      {hp.habit.category} · {hp.stats.totalCompletions} total completed
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="flex items-center gap-1 font-mono text-[#FFB454]">
                    <Flame className="w-3.5 h-3.5" />
                    <span>{hp.stats.currentStreak}d</span>
                  </div>
                  <span className="font-mono-num font-bold text-[#35D49A] min-w-[36px] text-right">
                    {hp.stats.completionRate}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
