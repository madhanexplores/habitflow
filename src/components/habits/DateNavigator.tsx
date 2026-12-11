import React from 'react';
import {
  format,
  addDays,
  subDays,
  isToday,
  isSameDay,
  eachDayOfInterval,
} from 'date-fns';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import { formatDateKey } from '../../utils/date';

interface DateNavigatorProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
}

export const DateNavigator: React.FC<DateNavigatorProps> = ({
  selectedDate,
  onSelectDate,
}) => {
  // Generate 7 day sliding window centered on selected date
  const days = eachDayOfInterval({
    start: subDays(selectedDate, 3),
    end: addDays(selectedDate, 3),
  });

  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-3 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)]">
      {/* Date controls */}
      <div className="flex items-center justify-between sm:justify-start gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={() => onSelectDate(subDays(selectedDate, 1))}
            className="min-h-[36px] min-w-[36px] flex items-center justify-center p-1.5 rounded-xl border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[#7C5CFC]/40 transition shrink-0"
            aria-label="Previous day"
            title="Previous day"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 px-1.5 sm:px-2 py-1 min-w-0">
            <CalendarIcon className="w-4 h-4 text-[var(--accent-cyan-text)] shrink-0 hidden xs:block sm:block" />
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-bold text-[var(--text-primary)] truncate">
                {format(selectedDate, 'EEE, MMM d, yyyy')}
              </span>
              <span className="text-[10px] text-[var(--text-secondary)] font-mono truncate">
                {isToday(selectedDate) ? 'TODAY · ACTIVE SESSION' : 'HISTORICAL INSPECTION'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelectDate(addDays(selectedDate, 1))}
            className="min-h-[36px] min-w-[36px] flex items-center justify-center p-1.5 rounded-xl border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[#7C5CFC]/40 transition shrink-0"
            aria-label="Next day"
            title="Next day"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {!isToday(selectedDate) && (
          <button
            type="button"
            onClick={() => onSelectDate(new Date())}
            className="px-2.5 py-1.5 rounded-lg bg-[#7C5CFC]/15 text-[var(--accent-primary-text)] border border-[#7C5CFC]/35 text-xs font-semibold hover:bg-[#7C5CFC]/25 transition shrink-0"
          >
            Jump to Today
          </button>
        )}
      </div>

      {/* 7-day pill carousel */}
      <div className="grid grid-cols-7 sm:flex items-center gap-1 sm:gap-1.5">
        {days.map((day) => {
          const selected = isSameDay(day, selectedDate);
          const today = isToday(day);
          return (
            <button
              type="button"
              key={formatDateKey(day)}
              onClick={() => onSelectDate(day)}
              className={`min-h-[44px] sm:min-w-[44px] px-1 sm:px-2 py-1.5 rounded-xl flex flex-col items-center justify-center transition ${
                selected
                  ? 'bg-gradient-to-b from-[#7C5CFC] to-[#6848F2] text-white shadow-md shadow-[#7C5CFC]/25'
                  : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-surface)] border border-transparent'
              } ${today && !selected ? 'border-[#36C5F0]/50' : ''}`}
            >
              <span className="text-[9px] font-semibold uppercase tracking-wider">
                {format(day, 'EEE')}
              </span>
              <span className="text-xs font-bold font-mono-num mt-0.5">
                {format(day, 'd')}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
