import React, { useState } from 'react';
import {
  Flame,
  Check,
  Shield,
  Pin,
  Sun,
  Moon,
  Sparkles,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { AuthModal } from './AuthModal';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

interface PreviewLoopItem {
  id: string;
  title: string;
  kind: 'Routine' | 'Priority Task';
  meta: string;
  completed: boolean;
  completedTime?: string;
  nonNegotiable: boolean;
}

const INITIAL_PREVIEW_ITEMS: PreviewLoopItem[] = [
  {
    id: 'p1',
    title: '45m Deep Focus Sprint',
    kind: 'Routine',
    meta: 'Projects · 09:00',
    completed: false,
    nonNegotiable: true,
  },
  {
    id: 'p2',
    title: 'Ship weekly sprint outline',
    kind: 'Priority Task',
    meta: 'Due Today · High',
    completed: false,
    nonNegotiable: true,
  },
  {
    id: 'p3',
    title: 'Read 20 pages',
    kind: 'Routine',
    meta: 'Learning · 21:00',
    completed: true,
    completedTime: '08:15 AM',
    nonNegotiable: false,
  },
];

function getRingStrokeColor(pct: number): string {
  if (pct >= 100) return '#35D49A';
  if (pct >= 70) return '#FFB454';
  if (pct >= 35) return '#36C5F0';
  return '#7C5CFC';
}

export const LandingStation: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { enableDemoMode } = useAuth();
  const [previewItems, setPreviewItems] = useState<PreviewLoopItem[]>(INITIAL_PREVIEW_ITEMS);
  const [winsExpanded, setWinsExpanded] = useState(true);

  const openItems = previewItems.filter((item) => !item.completed);
  const completedItems = previewItems.filter((item) => item.completed);
  const pct = Math.round((completedItems.length / previewItems.length) * 100);

  const togglePreviewItem = (id: string) => {
    setPreviewItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              completed: !item.completed,
              completedTime: !item.completed ? 'Just now' : undefined,
            }
          : item
      )
    );
  };

  const togglePreviewPin = (id: string) => {
    setPreviewItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, nonNegotiable: !item.nonNegotiable } : item
      )
    );
  };

  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;
  const strokeColor = getRingStrokeColor(pct);

  const gradientCue =
    pct === 100
      ? '100% closed — daily streak protected'
      : openItems.length === 1
      ? '1 item left to reach 100%'
      : `Only ${pct}% done — close 1 quick win to build momentum`;

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] overflow-x-clip">
      {/* Subtle Top Bar */}
      <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-main)]/90 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#7C5CFC] to-[#36C5F0] p-0.5 flex items-center justify-center shrink-0 shadow-md shadow-[#7C5CFC]/20">
              <div className="w-full h-full bg-[#080B12] rounded-[9px] flex items-center justify-center">
                <span className="font-extrabold text-xs tracking-wider text-white">HF</span>
              </div>
            </div>
            <span className="font-bold text-base tracking-tight text-[var(--text-primary)]">
              HabitFlow
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-[#FFB454]" />
              ) : (
                <Moon className="w-4 h-4 text-[#7C5CFC]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => enableDemoMode('Commander')}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[#35D49A]/50 text-xs font-semibold text-[var(--accent-success-text)] flex items-center gap-1.5 whitespace-nowrap transition"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>Open Demo Sandbox</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Two-Column Hero & Entry Station */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left 7 Cols: Psychological Value Proposition + Interactive Open Loops vs Completed Wins Preview */}
          <section className="lg:col-span-7 space-y-6">
            <div className="space-y-3.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[11px] font-semibold text-[var(--accent-cyan-text)]">
                <Flame className="w-3.5 h-3.5 text-[var(--accent-warning-text)] shrink-0" />
                <span>Daily Closure System · Open Loops vs. Completed Wins</span>
              </div>

              <h1
                className="font-extrabold tracking-tight text-[var(--text-primary)] leading-[1.12]"
                style={{ fontSize: 'clamp(2rem, 3.8vw, 3.25rem)' }}
              >
                Close today&apos;s loops before midnight.
              </h1>

              <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-xl leading-relaxed">
                Stop letting daily intentions disappear inside noisy checklists. HabitFlow isolates your unfinished{' '}
                <strong className="text-[var(--text-primary)] font-semibold">Open Loops</strong>, shows how close you are to 100%, lets you pin{' '}
                <strong className="text-[var(--text-primary)] font-semibold">Non-Negotiables</strong>, and locks every win into a visible record.
              </p>
            </div>

            {/* Interactive Live Preview Card */}
            <div
              className="rounded-3xl border border-[var(--border-subtle)] p-4 sm:p-6 space-y-4"
              style={{
                background: 'var(--hero-bg)',
                boxShadow: 'var(--shadow-hero)',
              }}
            >
              {/* Interactive Header + Goal-Gradient Ring */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-[var(--accent-primary-text)]">
                      Interactive Preview
                    </span>
                    <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                      Tap items below to test closure
                    </span>
                  </div>
                  <p className="text-sm sm:text-base font-bold text-[var(--text-primary)]">
                    {openItems.length === 0
                      ? "Today's loop is completely closed!"
                      : `${openItems.length} open ${openItems.length === 1 ? 'loop' : 'loops'} left to close today`}
                  </p>
                  <p className="text-xs text-[var(--accent-warning-text)] font-medium flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {openItems.length === 0
                        ? '7-day streak secured for today'
                        : 'Protect your 7-day streak — complete remaining protocols'}
                    </span>
                  </p>
                </div>

                {/* Live Goal-Gradient Ring */}
                <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shrink-0 self-start sm:self-auto">
                  <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
                    <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48">
                      <circle
                        cx="24"
                        cy="24"
                        r={radius}
                        stroke="var(--ring-track)"
                        strokeWidth="4.5"
                        fill="none"
                      />
                      <circle
                        cx="24"
                        cy="24"
                        r={radius}
                        stroke={strokeColor}
                        strokeWidth="4.5"
                        strokeDasharray={circumference}
                        strokeDashoffset={offset}
                        strokeLinecap="round"
                        fill="none"
                        className="transition-all duration-500 ease-out"
                      />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-[11px] font-mono-num font-bold text-[var(--text-primary)]">
                      {pct}%
                    </span>
                  </div>
                  <div className="min-w-0 max-w-[175px]">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-secondary)] block">
                      Finish-Line Momentum
                    </span>
                    <span className="text-xs font-semibold text-[var(--text-primary)] leading-snug block">
                      {gradientCue}
                    </span>
                  </div>
                </div>
              </div>

              {/* Active Open Loops */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                    Active Open Loops ({openItems.length})
                  </span>
                  <span className="text-[11px] font-medium text-[var(--accent-warning-text)]">
                    Pending Closure
                  </span>
                </div>

                {openItems.length === 0 ? (
                  <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[#35D49A]/35 text-xs text-[var(--accent-success-text)] font-semibold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>All preview loops closed. Uncheck any win below to reset.</span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {openItems.map((item) => (
                      <div
                        key={item.id}
                        className={`p-3 rounded-2xl border flex items-center justify-between gap-2.5 transition ${
                          item.nonNegotiable
                            ? 'bg-[var(--bg-surface)] border-[#7C5CFC]/45 shadow-sm'
                            : 'bg-[var(--bg-surface)] border-[var(--border-strong)]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <button
                            type="button"
                            onClick={() => togglePreviewItem(item.id)}
                            className="w-6 h-6 rounded-lg border-2 border-[#7C5CFC]/60 hover:border-[#35D49A] hover:bg-[#35D49A]/15 flex items-center justify-center text-transparent hover:text-[#35D49A] transition shrink-0"
                            aria-label={`Complete ${item.title}`}
                          >
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </button>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs sm:text-sm font-bold text-[var(--text-primary)] truncate">
                                {item.title}
                              </span>
                              {item.nonNegotiable && (
                                <span className="px-1.5 py-0.5 rounded bg-[#7C5CFC]/15 text-[var(--accent-primary-text)] text-[10px] font-bold whitespace-nowrap">
                                  Non-Negotiable
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-[var(--text-secondary)] block">
                              {item.kind} · {item.meta}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => togglePreviewPin(item.id)}
                            className={`p-1.5 rounded-lg border text-xs transition ${
                              item.nonNegotiable
                                ? 'bg-[#7C5CFC]/15 border-[#7C5CFC]/40 text-[var(--accent-primary-text)]'
                                : 'bg-[var(--bg-surface-muted)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                            }`}
                            title={item.nonNegotiable ? 'Unpin Non-Negotiable' : 'Pin as Non-Negotiable'}
                            aria-label={item.nonNegotiable ? 'Unpin Non-Negotiable' : 'Pin as Non-Negotiable'}
                          >
                            <Pin className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => togglePreviewItem(item.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#7C5CFC] hover:bg-[#6848F2] text-white text-[11px] font-semibold whitespace-nowrap transition"
                          >
                            Close
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Collapsible Completed Wins */}
              <div className="pt-2 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setWinsExpanded((prev) => !prev)}
                  className="w-full flex items-center justify-between gap-2 py-1 text-left"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent-success-text)]">
                      Completed Today / Wins Locked In
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#35D49A]/15 text-[var(--accent-success-text)] text-[10px] font-mono font-bold whitespace-nowrap">
                      {completedItems.length} {completedItems.length === 1 ? 'win' : 'wins'} secured today
                    </span>
                  </div>
                  {winsExpanded ? (
                    <ChevronUp className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
                  )}
                </button>

                {winsExpanded && (
                  <div className="mt-2 space-y-1.5">
                    {completedItems.length === 0 ? (
                      <p className="text-xs text-[var(--text-secondary)] py-2">
                        Complete an open loop above to lock in your first win.
                      </p>
                    ) : (
                      completedItems.map((item) => (
                        <div
                          key={item.id}
                          className="px-3 py-2 rounded-xl bg-[#35D49A]/10 border border-[#35D49A]/25 flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <button
                              type="button"
                              onClick={() => togglePreviewItem(item.id)}
                              className="w-4 h-4 rounded bg-[#35D49A] text-[#080B12] flex items-center justify-center shrink-0"
                              title="Reopen item"
                            >
                              <Check className="w-3 h-3 stroke-[3]" />
                            </button>
                            <span className="font-medium text-[var(--text-primary)] line-through opacity-80 truncate">
                              {item.title}
                            </span>
                          </div>
                          <span className="text-[10px] font-mono text-[var(--accent-success-text)] flex items-center gap-1 shrink-0">
                            <Clock className="w-3 h-3" />
                            {item.completedTime || 'Locked in'}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Right 5 Cols: Streamlined Entry Station */}
          <section className="lg:col-span-5 flex justify-center lg:justify-end">
            <AuthModal isOpen={true} embedded={true} />
          </section>
        </div>
      </main>
    </div>
  );
};
