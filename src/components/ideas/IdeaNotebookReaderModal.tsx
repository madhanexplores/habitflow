import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Edit2,
  Trash2,
  Copy,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  BookOpen,
  History,
  RotateCcw,
} from 'lucide-react';
import { Idea, IdeaStatus } from '../../types';
import { ICON_MAP, STATUS_META, PRIORITY_META } from './IdeaCard';

interface IdeaNotebookReaderModalProps {
  isOpen: boolean;
  onClose: () => void;
  idea: Idea | null;
  ideas: Idea[];
  onEdit: (idea: Idea) => void;
  onDelete: (ideaId: string) => void;
  onDuplicate: (ideaId: string) => void;
  onChangeStatus: (ideaId: string, status: IdeaStatus, note?: string) => void;
  onReopen: (ideaId: string) => void;
  onSelectIdea: (idea: Idea) => void;
}

export const IdeaNotebookReaderModal: React.FC<IdeaNotebookReaderModalProps> = ({
  isOpen,
  onClose,
  idea,
  ideas,
  onEdit,
  onDelete,
  onDuplicate,
  onChangeStatus,
  onReopen,
  onSelectIdea,
}) => {
  const [showHistory, setShowHistory] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setConfirmDelete(false);
  }, [idea?.id, isOpen]);

  useEffect(() => {
    if (!isOpen || !idea) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        navigateIdea('prev');
      } else if (e.key === 'ArrowRight') {
        navigateIdea('next');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, idea, ideas]);

  if (!isOpen || !idea || typeof document === 'undefined') return null;

  const currentIndex = ideas.findIndex((i) => i.id === idea.id);
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex >= 0 && currentIndex < ideas.length - 1;

  const navigateIdea = (direction: 'prev' | 'next') => {
    if (direction === 'prev' && hasPrev) {
      onSelectIdea(ideas[currentIndex - 1]);
    } else if (direction === 'next' && hasNext) {
      onSelectIdea(ideas[currentIndex + 1]);
    }
  };

  const IconComponent = ICON_MAP[idea.icon] || BookOpen;
  const statusInfo = STATUS_META[idea.status] || STATUS_META.inbox;
  const priorityInfo = PRIORITY_META[idea.priority] || PRIORITY_META.medium;

  const formattedCreated = new Date(idea.createdAt).toLocaleDateString(undefined, {
    dateStyle: 'medium',
  });

  const formattedCompleted = idea.completedAt
    ? new Date(idea.completedAt).toLocaleDateString(undefined, {
        dateStyle: 'medium',
      })
    : null;

  const bodyText = idea.fullDescription?.trim() || idea.shortDescription?.trim() || '';

  const renderFormattedDescription = (text: string) => {
    if (!text) {
      return (
        <div className="py-8 text-center text-slate-500 italic text-sm">
          No notes yet. Click Edit to write your outline.
        </div>
      );
    }

    const lines = text.split('\n');
    return lines.map((line, index) => {
      const trimmed = line.trim();

      if (line.startsWith('# ')) {
        return (
          <h2
            key={index}
            className="text-xl sm:text-2xl font-bold text-white mt-5 mb-2 pb-1 border-b border-slate-800"
          >
            {line.substring(2)}
          </h2>
        );
      }
      if (line.startsWith('## ')) {
        return (
          <h3
            key={index}
            className="text-lg font-bold text-[#36C5F0] mt-4 mb-2"
          >
            {line.substring(3)}
          </h3>
        );
      }
      if (line.startsWith('### ')) {
        return (
          <h4
            key={index}
            className="text-base font-bold text-[#7C5CFC] mt-3 mb-1.5"
          >
            {line.substring(4)}
          </h4>
        );
      }
      if (trimmed.startsWith('- [ ] ') || trimmed.startsWith('- [x] ')) {
        const isChecked = trimmed.startsWith('- [x] ');
        const itemText = trimmed.substring(6);
        return (
          <div key={index} className="flex items-start gap-2.5 my-1.5 pl-1">
            <span
              className={`w-4 h-4 rounded border mt-0.5 flex items-center justify-center shrink-0 ${
                isChecked
                  ? 'bg-[#35D49A] border-[#35D49A] text-slate-950 font-bold text-xs'
                  : 'border-slate-600 bg-slate-900/60'
              }`}
            >
              {isChecked && '✓'}
            </span>
            <span
              className={`text-sm sm:text-base leading-relaxed ${
                isChecked ? 'line-through text-slate-400' : 'text-slate-200'
              }`}
            >
              {itemText}
            </span>
          </div>
        );
      }
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        return (
          <li key={index} className="ml-5 list-disc text-sm sm:text-base text-slate-200 leading-relaxed my-1">
            {trimmed.substring(2)}
          </li>
        );
      }
      if (/^\d+\.\s/.test(trimmed)) {
        return (
          <div key={index} className="ml-5 text-sm sm:text-base text-slate-200 leading-relaxed my-1">
            {trimmed}
          </div>
        );
      }
      if (trimmed.startsWith('> ')) {
        return (
          <blockquote
            key={index}
            className="p-3 my-2 text-sm italic text-slate-300 bg-[#080B12]/60 border border-slate-800 rounded-xl"
          >
            {trimmed.substring(2)}
          </blockquote>
        );
      }
      if (!trimmed) {
        return <div key={index} className="h-3" />;
      }

      return (
        <p key={index} className="text-sm sm:text-base text-slate-200 leading-relaxed my-1.5">
          {line}
        </p>
      );
    });
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-3xl h-full sm:h-[90vh] sm:rounded-2xl bg-[#0F1424] border border-[var(--border-subtle)] shadow-2xl flex flex-col text-[#F5F7FF] overflow-hidden">
        {/* Top Bar */}
        <div className="px-4 sm:px-5 py-3 border-b border-slate-800 flex items-center justify-between gap-2 sm:gap-3 bg-[#080B12]/80 shrink-0">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => navigateIdea('prev')}
              disabled={!hasPrev}
              className="p-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition flex items-center gap-1 text-xs"
              title="Previous"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Prev</span>
            </button>
            <span className="text-xs font-mono tabular-nums text-slate-500 px-1.5">
              {currentIndex + 1} / {ideas.length}
            </span>
            <button
              onClick={() => navigateIdea('next')}
              disabled={!hasNext}
              className="p-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition flex items-center gap-1 text-xs"
              title="Next"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onDuplicate(idea.id)}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition flex items-center gap-1.5 text-xs"
              title="Duplicate"
            >
              <Copy className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Duplicate</span>
            </button>

            <button
              onClick={() => onEdit(idea)}
              className="px-3 py-1.5 rounded-xl bg-[#7C5CFC] hover:bg-[#6848F2] text-white font-semibold transition flex items-center gap-1.5 text-xs"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Reading Body */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-10 py-5 sm:py-7 space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] flex items-center justify-center text-[#36C5F0] shrink-0">
                  <IconComponent className="w-5 h-5" />
                </div>

                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="font-semibold text-[#36C5F0]">{idea.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className={priorityInfo.badge}>{priorityInfo.label}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 font-mono tabular-nums flex-wrap">
                    <span>Created {formattedCreated}</span>
                    {formattedCompleted && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#35D49A]">Completed {formattedCompleted}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Status Switcher */}
              <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800 max-w-full overflow-x-auto">
                {(['inbox', 'to_process', 'in_progress', 'completed'] as IdeaStatus[]).map((st) => (
                  <button
                    key={st}
                    onClick={() => onChangeStatus(idea.id, st)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition ${
                      idea.status === st
                        ? 'bg-[#7C5CFC] text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {STATUS_META[st].label}
                  </button>
                ))}
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-snug">
              {idea.title}
            </h1>
          </div>

          <div className="border-t border-slate-800" />

          {/* Full Description */}
          <div className="max-w-none space-y-1 text-slate-200">
            {renderFormattedDescription(bodyText)}
          </div>

          {idea.status === 'completed' && (
            <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/30 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-emerald-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Completed idea — reopen anytime to edit or iterate.</span>
              </div>
              <button
                onClick={() => onReopen(idea.id)}
                className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center gap-1.5 transition shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reopen</span>
              </button>
            </div>
          )}

          {/* Optional History */}
          {idea.statusHistory && idea.statusHistory.length > 0 && (
            <div className="pt-4 border-t border-slate-800/80">
              <button
                onClick={() => setShowHistory((prev) => !prev)}
                className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5"
              >
                <History className="w-3.5 h-3.5" />
                <span>{showHistory ? 'Hide history' : `History (${idea.statusHistory.length})`}</span>
              </button>

              {showHistory && (
                <div className="mt-3 space-y-2 p-3.5 rounded-xl bg-[#080B12]/80 border border-slate-800 text-xs">
                  {idea.statusHistory.map((h, i) => (
                    <div key={i} className="flex items-center justify-between gap-3 text-slate-300">
                      <span className="capitalize">{h.status.replace('_', ' ')}</span>
                      <span className="font-mono text-[11px] text-slate-500">
                        {new Date(h.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-800 bg-[#080B12]/80 flex items-center justify-between gap-3 text-xs shrink-0">
          {confirmDelete ? (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-rose-300 font-medium">Delete this idea?</span>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  await onDelete(idea.id);
                  setConfirmDelete(false);
                  onClose();
                }}
                className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold transition"
              >
                Confirm Delete
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="text-rose-400 hover:text-rose-300 font-medium flex items-center gap-1.5 transition"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete</span>
            </button>
          )}

          <button
            onClick={() => onEdit(idea)}
            className="px-4 py-2 rounded-xl bg-[#7C5CFC] hover:bg-[#6848F2] text-white font-semibold flex items-center gap-1.5 transition shrink-0"
          >
            <Edit2 className="w-3.5 h-3.5" />
            <span>Edit Idea</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
