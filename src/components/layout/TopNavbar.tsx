import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink } from 'react-router-dom';
import {
  Sun,
  Moon,
  Settings,
  RefreshCw,
  CheckCircle,
  Menu,
  X,
  LayoutDashboard,
  CheckCircle2,
  Lightbulb,
  ListTodo,
  CalendarDays,
  BarChart3,
  BookOpen,
  Plus,
  LogOut,
  Flame,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useHabits } from '../../context/HabitContext';
import { PWAInstallButton } from '../common/PWAInstallButton';

interface TopNavbarProps {
  onOpenNewHabit?: () => void;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({ onOpenNewHabit }) => {
  const { userProfile, userSettings, isDemoMode, exitDemoMode, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { syncing, globalStreak, dailyProgress } = useHabits();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [mobileMenuOpen]);

  const navItems = [
    { to: '/', label: 'Command Center', icon: LayoutDashboard },
    { to: '/habits', label: 'Habit Matrix', icon: CheckCircle2 },
    { to: '/ideas', label: 'Ideas Notebook', icon: Lightbulb },
    { to: '/tasks', label: 'Task Matrix', icon: ListTodo },
    { to: '/calendar', label: 'Calendar & Streaks', icon: CalendarDays },
    { to: '/analytics', label: 'Telemetry & Analytics', icon: BarChart3 },
    { to: '/notes', label: 'Daily Review & Notes', icon: BookOpen },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <header className="sticky top-0 z-30 h-14 bg-[var(--bg-main)]/90 backdrop-blur-md border-b border-[var(--border-subtle)] px-3 sm:px-4 md:px-6 flex items-center justify-between gap-2 sm:gap-4">
      {/* Mobile Menu Trigger + Brand Wordmark */}
      <div className="flex items-center gap-2 md:hidden min-w-0">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-slate-800/40 transition shrink-0"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Link to="/" className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#7C5CFC] to-[#36C5F0] p-0.5 flex items-center justify-center shrink-0">
            <div className="w-full h-full bg-[#080B12] rounded-[6px] flex items-center justify-center">
              <span className="font-extrabold text-[10px] text-white">HF</span>
            </div>
          </div>
          <span className="font-bold text-sm tracking-wide text-[var(--text-primary)] truncate">
            HabitFlow
          </span>
        </Link>
      </div>

      {/* Desktop Breadcrumb/Status */}
      <div className="hidden md:flex items-center gap-4 text-xs text-[var(--text-secondary)]">
        <div className="flex items-center gap-2 font-mono">
          <span className="w-2 h-2 rounded-full bg-[#35D49A]" />
          <span>{isDemoMode ? 'DEMO COMMAND STATION' : 'HQ SYSTEM ACTIVE'}</span>
        </div>
        <span aria-hidden="true" className="text-slate-700">·</span>
        <span className="font-medium text-[var(--text-primary)]">
          Streak: <strong className="text-[#FFB454] font-mono-num">{globalStreak.currentStreak} days</strong>
        </span>
        <span aria-hidden="true" className="text-slate-700">·</span>
        <span>
          Today: <strong className="text-[#35D49A] font-mono-num">{dailyProgress.percentage}%</strong>
        </span>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-1.5 sm:gap-3 ml-auto shrink-0">
        {isDemoMode && (
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="px-2 py-0.5 rounded-md bg-[#FFB454]/15 border border-[#FFB454]/30 text-[#FFB454] text-[10px] font-mono font-bold">
              PREVIEW
            </span>
            <button
              type="button"
              onClick={exitDemoMode}
              className="hidden sm:inline-flex text-xs font-semibold text-[#36C5F0] hover:underline"
            >
              Sign In
            </button>
          </div>
        )}

        {/* Syncing indicator */}
        {!isDemoMode && (
          syncing ? (
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-blue-500/10 text-xs font-mono text-[#36C5F0]" title="Syncing changes with Cloud Firestore">
              <RefreshCw className="w-3 h-3 animate-spin" />
              <span className="hidden sm:inline text-[11px]">Syncing</span>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-mono text-[#35D49A]/80">
              <CheckCircle className="w-3 h-3" />
              <span>Synced</span>
            </div>
          )
        )}

        {/* PWA Install Button on mobile header */}
        <div className="md:hidden">
          <PWAInstallButton compact />
        </div>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-surface)] transition"
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-[#FFB454]" /> : <Moon className="w-4 h-4 text-[#7C5CFC]" />}
        </button>

        {/* Settings Link */}
        <Link
          to="/settings"
          className="p-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-surface)] transition"
          title="Account and App Settings"
          aria-label="Account Settings"
        >
          <Settings className="w-4 h-4" />
        </Link>

        {/* User Avatar */}
        <Link
          to="/settings"
          className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#7C5CFC] to-[#36C5F0] p-0.5 shadow-md flex items-center justify-center shrink-0 hover:scale-105 transition-transform"
          title={userProfile?.displayName || 'User Profile'}
        >
          <div className="w-full h-full bg-[#101522] rounded-full flex items-center justify-center text-xs font-bold text-white">
            {userProfile?.displayName?.charAt(0).toUpperCase() || 'C'}
          </div>
        </Link>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="md:hidden fixed inset-0 z-50 flex">
            <div
              className="fixed inset-0 bg-black/75 backdrop-blur-sm"
              onClick={() => setMobileMenuOpen(false)}
            />

            <aside className="relative z-10 w-72 max-w-[82vw] h-full bg-[var(--bg-secondary)] border-r border-[var(--border-subtle)] flex flex-col shadow-2xl">
              {/* Drawer Header */}
              <div className="h-14 px-4 border-b border-[var(--border-subtle)] flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#7C5CFC] to-[#36C5F0] p-0.5 flex items-center justify-center">
                    <div className="w-full h-full bg-[#080B12] rounded-[8px] flex items-center justify-center">
                      <span className="font-extrabold text-xs text-white">HF</span>
                    </div>
                  </div>
                  <div className="leading-tight">
                    <span className="font-bold text-sm text-[var(--text-primary)] block">
                      HabitFlow
                    </span>
                    <span className="text-[10px] font-mono text-[var(--text-secondary)]">
                      COMMAND CENTER
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-surface)] transition"
                  aria-label="Close navigation menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Quick New Habit CTA */}
              {onOpenNewHabit && (
                <div className="p-3 border-b border-[var(--border-subtle)]">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenNewHabit();
                    }}
                    className="w-full min-h-[42px] flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7C5CFC] to-[#6848F2] text-white font-semibold text-xs shadow-lg shadow-[#7C5CFC]/25"
                  >
                    <Plus className="w-4 h-4" />
                    <span>New Habit</span>
                  </button>
                </div>
              )}

              {/* All Navigation Routes */}
              <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `min-h-[42px] flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-colors ${
                          isActive
                            ? 'bg-[#7C5CFC]/15 text-[var(--accent-cyan-text)] border border-[#7C5CFC]/30'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-surface)]'
                        }`
                      }
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>

              {/* Mini HUD + User Footer */}
              <div className="p-3 border-t border-[var(--border-subtle)] space-y-3 shrink-0">
                <div className="p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                    <Flame className="w-4 h-4 text-[var(--accent-warning-text)]" />
                    <span>{globalStreak.currentStreak}d Streak</span>
                  </span>
                  <span className="font-mono font-bold text-[var(--accent-success-text)]">
                    Today {dailyProgress.percentage}%
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)]">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                      {userProfile?.displayName || userSettings?.displayName || 'Commander'}
                    </p>
                    <p className="text-[10px] text-[var(--text-secondary)] truncate">
                      {userProfile?.email || (isDemoMode ? 'Demo Workspace' : '')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      if (isDemoMode) {
                        exitDemoMode();
                      } else {
                        logout();
                      }
                    }}
                    className="p-2 rounded-lg text-[var(--text-secondary)] hover:text-[var(--accent-danger-text)] hover:bg-[var(--hover-surface)] transition shrink-0"
                    title={isDemoMode ? 'Exit Demo' : 'Logout'}
                    aria-label={isDemoMode ? 'Exit Demo' : 'Logout'}
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </aside>
          </div>,
          document.body
        )}
    </header>
  );
};
