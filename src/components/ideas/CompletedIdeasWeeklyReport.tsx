import React, { useState, useMemo } from 'react';
import {
  startOfWeek,
  endOfWeek,
  subWeeks,
  format,
  isWithinInterval,
  parseISO,
  isValid,
  startOfDay,
  endOfDay,
} from 'date-fns';
import {
  CheckCircle2,
  Calendar,
  Download,
  Printer,
  TrendingUp,
  TrendingDown,
  Award,
  Sparkles,
  ArrowRight,
  RotateCcw,
  Edit2,
  FileSpreadsheet,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Idea } from '../../types';
import { ICON_MAP } from './IdeaCard';

interface CompletedIdeasWeeklyReportProps {
  ideas: Idea[];
  onRead: (idea: Idea) => void;
  onEdit: (idea: Idea) => void;
  onReopen: (ideaId: string) => void;
}

const CATEGORY_COLORS = [
  '#7C5CFC',
  '#36C5F0',
  '#35D49A',
  '#FFB454',
  '#F43F5E',
  '#A855F7',
  '#14B8A6',
  '#3B82F6',
  '#EC4899',
  '#6366F1',
];

export const CompletedIdeasWeeklyReport: React.FC<CompletedIdeasWeeklyReportProps> = ({
  ideas,
  onRead,
  onEdit,
  onReopen,
}) => {
  const [rangeMode, setRangeMode] = useState<'this_week' | 'last_week' | 'custom'>('this_week');
  const [customStart, setCustomStart] = useState(() => format(subWeeks(new Date(), 2), 'yyyy-MM-dd'));
  const [customEnd, setCustomEnd] = useState(() => format(new Date(), 'yyyy-MM-dd'));

  // Define date intervals
  const { currentInterval, previousInterval, periodLabel } = useMemo(() => {
    const now = new Date();
    if (rangeMode === 'this_week') {
      const start = startOfWeek(now, { weekStartsOn: 1 });
      const end = endOfWeek(now, { weekStartsOn: 1 });
      const prevStart = startOfWeek(subWeeks(now, 1), { weekStartsOn: 1 });
      const prevEnd = endOfWeek(subWeeks(now, 1), { weekStartsOn: 1 });
      return {
        currentInterval: { start, end },
        previousInterval: { start: prevStart, end: prevEnd },
        periodLabel: `This Week (${format(start, 'MMM d')} - ${format(end, 'MMM d, yyyy')})`,
      };
    } else if (rangeMode === 'last_week') {
      const prev = subWeeks(now, 1);
      const start = startOfWeek(prev, { weekStartsOn: 1 });
      const end = endOfWeek(prev, { weekStartsOn: 1 });
      const prev2 = subWeeks(now, 2);
      const prevStart = startOfWeek(prev2, { weekStartsOn: 1 });
      const prevEnd = endOfWeek(prev2, { weekStartsOn: 1 });
      return {
        currentInterval: { start, end },
        previousInterval: { start: prevStart, end: prevEnd },
        periodLabel: `Last Week (${format(start, 'MMM d')} - ${format(end, 'MMM d, yyyy')})`,
      };
    } else {
      const parsedStart = parseISO(customStart);
      const parsedEnd = parseISO(customEnd);
      const rawStart = isValid(parsedStart) ? startOfDay(parsedStart) : startOfDay(subWeeks(now, 2));
      const rawEnd = isValid(parsedEnd) ? endOfDay(parsedEnd) : endOfDay(now);
      const start = rawStart <= rawEnd ? rawStart : startOfDay(rawEnd);
      const end = rawStart <= rawEnd ? rawEnd : endOfDay(rawStart);
      const diffMs = Math.max(86400000, end.getTime() - start.getTime());
      const prevStart = new Date(start.getTime() - diffMs);
      const prevEnd = new Date(start.getTime() - 1);
      return {
        currentInterval: { start, end },
        previousInterval: { start: prevStart, end: prevEnd },
        periodLabel: `Custom Range (${format(start, 'MMM d')} - ${format(end, 'MMM d, yyyy')})`,
      };
    }
  }, [rangeMode, customStart, customEnd]);

  // Filter completed ideas within interval
  const completedInPeriod = useMemo(() => {
    return ideas.filter((idea) => {
      if (idea.status !== 'completed' || !idea.completedAt) return false;
      try {
        const completedDate = parseISO(idea.completedAt);
        return isWithinInterval(completedDate, currentInterval);
      } catch {
        return false;
      }
    });
  }, [ideas, currentInterval]);

  // Completed in previous comparison period
  const completedInPrevPeriod = useMemo(() => {
    return ideas.filter((idea) => {
      if (idea.status !== 'completed' || !idea.completedAt) return false;
      try {
        const completedDate = parseISO(idea.completedAt);
        return isWithinInterval(completedDate, previousInterval);
      } catch {
        return false;
      }
    });
  }, [ideas, previousInterval]);

  // Daily breakdown (Mon -> Sun)
  const dailyBreakdown = useMemo(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const counts: Record<string, number> = {
      Mon: 0,
      Tue: 0,
      Wed: 0,
      Thu: 0,
      Fri: 0,
      Sat: 0,
      Sun: 0,
    };

    completedInPeriod.forEach((idea) => {
      if (!idea.completedAt) return;
      const parsed = parseISO(idea.completedAt);
      if (!isValid(parsed)) return;
      const day = format(parsed, 'EEE');
      if (counts[day] !== undefined) {
        counts[day]++;
      }
    });

    return days.map((day) => ({
      day,
      completed: counts[day] || 0,
    }));
  }, [completedInPeriod]);

  // Most productive day
  const mostProductiveDay = useMemo(() => {
    let maxDay = 'N/A';
    let maxCount = 0;
    dailyBreakdown.forEach((item) => {
      if (item.completed > maxCount) {
        maxCount = item.completed;
        maxDay = item.day;
      }
    });
    return maxCount > 0 ? `${maxDay} (${maxCount} completed)` : 'No completions yet';
  }, [dailyBreakdown]);

  // Category distribution
  const categoryData = useMemo(() => {
    const counts: Record<string, number> = {};
    completedInPeriod.forEach((idea) => {
      counts[idea.category] = (counts[idea.category] || 0) + 1;
    });

    return Object.entries(counts).map(([name, value]) => ({
      name,
      value,
    }));
  }, [completedInPeriod]);

  // Period delta comparison
  const delta = completedInPeriod.length - completedInPrevPeriod.length;
  const percentageDelta =
    completedInPrevPeriod.length > 0
      ? Math.round((delta / completedInPrevPeriod.length) * 100)
      : completedInPeriod.length > 0
      ? 100
      : 0;

  // Export to CSV
  const handleExportCSV = () => {
    const headers = [
      'ID',
      'Title',
      'Category',
      'Priority',
      'Created Date',
      'Completed Date',
    ];

    const rows = completedInPeriod.map((idea) => [
      `"${idea.id}"`,
      `"${idea.title.replace(/"/g, '""')}"`,
      `"${idea.category}"`,
      `"${idea.priority}"`,
      `"${idea.createdAt}"`,
      `"${idea.completedAt || ''}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `habitflow_completed_ideas_report_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Range Filter Controls & Export Actions */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#35D49A]" />
            <span>Completed Ideas & Weekly Report</span>
          </h3>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            {periodLabel}
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2">
          {/* Mode switch */}
          <div className="flex items-center p-1 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold">
            <button
              onClick={() => setRangeMode('this_week')}
              className={`px-3 py-1.5 rounded-lg transition ${
                rangeMode === 'this_week'
                  ? 'bg-[#7C5CFC] text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              This Week
            </button>
            <button
              onClick={() => setRangeMode('last_week')}
              className={`px-3 py-1.5 rounded-lg transition ${
                rangeMode === 'last_week'
                  ? 'bg-[#7C5CFC] text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Last Week
            </button>
            <button
              onClick={() => setRangeMode('custom')}
              className={`px-3 py-1.5 rounded-lg transition ${
                rangeMode === 'custom'
                  ? 'bg-[#7C5CFC] text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Custom
            </button>
          </div>

          {/* Export buttons */}
          <button
            onClick={handleExportCSV}
            disabled={completedInPeriod.length === 0}
            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-200 hover:text-white transition flex items-center gap-1.5 disabled:opacity-40"
            title="Export CSV spreadsheet"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#35D49A]" />
            <span>CSV</span>
          </button>

          <button
            onClick={() => window.print()}
            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-200 hover:text-white transition flex items-center gap-1.5"
            title="Print / Save PDF Report"
          >
            <Printer className="w-4 h-4 text-[#36C5F0]" />
            <span>Print PDF</span>
          </button>
        </div>
      </div>

      {/* Custom Date Pickers */}
      {rangeMode === 'custom' && (
        <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center gap-3 text-xs flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 font-mono">From:</span>
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-[#7C5CFC]"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 font-mono">To:</span>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-[#7C5CFC]"
            />
          </div>
        </div>
      )}

      {/* Telemetry Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Total Completed */}
        <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-1">
          <span className="text-xs text-[var(--text-secondary)] font-medium">
            Ideas Completed
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold font-mono-num text-[#35D49A]">
              {completedInPeriod.length}
            </span>
          </div>
          <span className="text-[10px] text-slate-400 block font-mono">
            in selected reporting interval
          </span>
        </div>

        {/* Comparison with previous interval */}
        <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-1">
          <span className="text-xs text-[var(--text-secondary)] font-medium">
            Velocity vs Previous
          </span>
          <div className="flex items-baseline gap-2">
            <span
              className={`text-2xl sm:text-3xl font-extrabold font-mono-num ${
                delta >= 0 ? 'text-[#35D49A]' : 'text-rose-400'
              }`}
            >
              {delta >= 0 ? `+${delta}` : delta}
            </span>
            <span
              className={`text-xs font-bold font-mono flex items-center ${
                delta >= 0 ? 'text-[#35D49A]' : 'text-rose-400'
              }`}
            >
              {delta >= 0 ? <TrendingUp className="w-3.5 h-3.5 mr-0.5" /> : <TrendingDown className="w-3.5 h-3.5 mr-0.5" />}
              {percentageDelta}%
            </span>
          </div>
          <span className="text-[10px] text-slate-400 block font-mono">
            vs {completedInPrevPeriod.length} in prior period
          </span>
        </div>

        {/* Most Productive Day */}
        <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-1">
          <span className="text-xs text-[var(--text-secondary)] font-medium flex items-center gap-1">
            <Award className="w-3.5 h-3.5 text-amber-400" />
            Most Productive Day
          </span>
          <div className="text-base sm:text-lg font-bold text-white truncate my-1">
            {mostProductiveDay}
          </div>
          <span className="text-[10px] text-slate-400 block font-mono">
            highest output day of week
          </span>
        </div>

        {/* Active Categories */}
        <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-1">
          <span className="text-xs text-[var(--text-secondary)] font-medium">
            Active Categories
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono-num text-[#36C5F0]">
            {categoryData.length}
          </div>
          <span className="text-[10px] text-slate-400 block font-mono">
            distinct channels shipped
          </span>
        </div>
      </div>

      {/* Visual Charts: Daily Output & Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Breakdown Chart */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-3">
          <h4 className="text-xs font-bold text-white tracking-wider uppercase flex items-center gap-2">
            <span>Daily Completion Breakdown</span>
            <span className="font-mono text-[10px] text-slate-400 font-normal">
              (Number of ideas finished per day)
            </span>
          </h4>

          <div className="h-52 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyBreakdown} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <XAxis
                  dataKey="day"
                  stroke="#64748B"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: '#334155' }}
                />
                <YAxis
                  stroke="#64748B"
                  fontSize={11}
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={{ stroke: '#334155' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F1424',
                    borderColor: '#7C5CFC',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                  cursor={{ fill: 'rgba(124, 92, 252, 0.08)' }}
                />
                <Bar
                  dataKey="completed"
                  name="Ideas Completed"
                  fill="#35D49A"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Pie Breakdown */}
        <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-3">
          <h4 className="text-xs font-bold text-white tracking-wider uppercase">
            Category Distribution
          </h4>

          {categoryData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-xs text-slate-500 text-center">
              No ideas completed in this timeframe
            </div>
          ) : (
            <div className="space-y-3">
              <div className="h-36 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={32}
                      outerRadius={56}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0F1424',
                        borderColor: '#7C5CFC',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-1.5 max-h-28 overflow-y-auto pr-1">
                {categoryData.map((cat, idx) => (
                  <div key={cat.name} className="flex items-center justify-between text-[11px]">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: CATEGORY_COLORS[idx % CATEGORY_COLORS.length] }}
                      />
                      <span className="text-slate-300 truncate">{cat.name}</span>
                    </div>
                    <span className="font-mono font-bold text-white ml-2">{cat.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* List of Completed Ideas with Reopen & Edit actions */}
      <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-white tracking-wider uppercase">
            Completed Ideas Roster ({completedInPeriod.length})
          </h4>
          <span className="text-[11px] text-slate-400 font-mono">
            You can reopen or edit anytime
          </span>
        </div>

        {completedInPeriod.length === 0 ? (
          <div className="py-12 text-center text-slate-500 text-xs">
            No completed ideas found in this interval. Move ideas to "Completed" to see them reflected here!
          </div>
        ) : (
          <div className="space-y-2.5">
            {completedInPeriod.map((idea) => {
              const IconComp = ICON_MAP[idea.icon] || Sparkles;

              return (
                <div
                  key={idea.id}
                  className="p-3.5 rounded-xl bg-[#0B0F1A] border border-slate-800 hover:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition group"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-9 h-9 rounded-xl bg-[#35D49A]/15 border border-[#35D49A]/30 flex items-center justify-center text-[#35D49A] shrink-0">
                      <IconComp className="w-4 h-4" />
                    </div>

                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2 text-[11px] text-slate-400">
                        <span className="text-[#36C5F0] font-medium">{idea.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-400 font-mono tabular-nums">
                          Finished {idea.completedAt && isValid(parseISO(idea.completedAt)) ? format(parseISO(idea.completedAt), 'MMM d') : ''}
                        </span>
                      </div>

                      <h5
                        onClick={() => onRead(idea)}
                        className="text-xs sm:text-sm font-bold text-white hover:text-[#36C5F0] transition cursor-pointer line-clamp-1"
                      >
                        {idea.title}
                      </h5>
                    </div>
                  </div>

                  {/* Actions: Reopen, Edit, Read */}
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <button
                      onClick={() => onReopen(idea.id)}
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center gap-1 transition"
                      title="Reopen idea back to in-progress"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reopen</span>
                    </button>

                    <button
                      onClick={() => onEdit(idea)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
                      title="Edit this idea"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => onRead(idea)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#7C5CFC]/20 hover:bg-[#7C5CFC]/30 text-[#36C5F0] text-xs font-semibold flex items-center gap-1 transition"
                    >
                      <span>Read</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
