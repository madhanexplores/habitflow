import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  CheckCircle2,
  Lightbulb,
  ListTodo,
  BarChart3,
} from 'lucide-react';

interface MobileBottomNavProps {
  onOpenNewHabit: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = () => {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--bg-secondary)]/95 backdrop-blur-lg border-t border-[var(--border-subtle)] pb-safe">
      <div className="grid grid-cols-5 items-center h-16 px-1">
        <NavLink
          to="/"
          className={({ isActive }) =>
            `min-h-[44px] min-w-[44px] flex flex-col items-center justify-center transition-colors ${
              isActive ? 'text-[#36C5F0]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`
          }
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="text-[10px] font-medium tracking-tight mt-1">Today</span>
        </NavLink>

        <NavLink
          to="/habits"
          className={({ isActive }) =>
            `min-h-[44px] min-w-[44px] flex flex-col items-center justify-center transition-colors ${
              isActive ? 'text-[#36C5F0]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`
          }
        >
          <CheckCircle2 className="w-5 h-5" />
          <span className="text-[10px] font-medium tracking-tight mt-1">Habits</span>
        </NavLink>

        <NavLink
          to="/ideas"
          className={({ isActive }) =>
            `min-h-[44px] min-w-[44px] flex flex-col items-center justify-center transition-colors ${
              isActive ? 'text-[#7C5CFC]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`
          }
        >
          <Lightbulb className="w-5 h-5" />
          <span className="text-[10px] font-medium tracking-tight mt-1">Ideas</span>
        </NavLink>

        <NavLink
          to="/tasks"
          className={({ isActive }) =>
            `min-h-[44px] min-w-[44px] flex flex-col items-center justify-center transition-colors ${
              isActive ? 'text-[#36C5F0]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`
          }
        >
          <ListTodo className="w-5 h-5" />
          <span className="text-[10px] font-medium tracking-tight mt-1">Tasks</span>
        </NavLink>

        <NavLink
          to="/analytics"
          className={({ isActive }) =>
            `min-h-[44px] min-w-[44px] flex flex-col items-center justify-center transition-colors ${
              isActive ? 'text-[#35D49A]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`
          }
        >
          <BarChart3 className="w-5 h-5" />
          <span className="text-[10px] font-medium tracking-tight mt-1">Analytics</span>
        </NavLink>
      </div>
    </div>
  );
};
