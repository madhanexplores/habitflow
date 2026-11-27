import React from 'react';
import {
  Lightbulb,
  Video,
  Camera,
  Sparkles,
  Briefcase,
  Code,
  Laptop,
  PenTool,
  Palette,
  Folder,
  MoreVertical,
  BookOpen,
  Edit2,
  Copy,
  Trash2,
  ArrowRight,
} from 'lucide-react';
import { Idea, IdeaPriority, IdeaStatus } from '../../types';
import { ConfirmDialog } from '../common/ConfirmDialog';

interface IdeaCardProps {
  idea: Idea;
  onRead: (idea: Idea) => void;
  onEdit: (idea: Idea) => void;
  onDelete: (ideaId: string) => void;
  onDuplicate: (ideaId: string) => void;
  onChangeStatus: (ideaId: string, status: IdeaStatus) => void;
}

export const ICON_MAP: Record<string, React.ElementType> = {
  lightbulb: Lightbulb,
  video: Video,
  camera: Camera,
  sparkles: Sparkles,
  briefcase: Briefcase,
  code: Code,
  laptop: Laptop,
  pen: PenTool,
  palette: Palette,
  folder: Folder,
};

export const STATUS_META: Record<
  IdeaStatus,
  { label: string; color: string; badge: string; border: string }
> = {
  inbox: {
    label: 'Inbox',
    color: 'text-sky-400',
    badge: 'text-sky-400',
    border: 'hover:border-sky-500/40',
  },
  to_process: {
    label: 'To Process',
    color: 'text-amber-400',
    badge: 'text-amber-400',
    border: 'hover:border-amber-500/40',
  },
  in_progress: {
    label: 'In Progress',
    color: 'text-[#36C5F0]',
    badge: 'text-[#36C5F0]',
    border: 'hover:border-[#7C5CFC]/40',
  },
  completed: {
    label: 'Completed',
    color: 'text-[#35D49A]',
    badge: 'text-[#35D49A]',
    border: 'hover:border-[#35D49A]/40',
  },
  archived: {
    label: 'Archived',
    color: 'text-slate-400',
    badge: 'text-slate-400',
    border: 'hover:border-slate-600/40',
  },
};

export const PRIORITY_META: Record<
  IdeaPriority,
  { label: string; badge: string }
> = {
  urgent: { label: 'Urgent', badge: 'text-rose-400' },
  high: { label: 'High', badge: 'text-amber-400' },
  medium: { label: 'Medium', badge: 'text-slate-400' },
  low: { label: 'Low', badge: 'text-slate-500' },
};

export function getIdeaPreviewText(idea: Idea): string {
  const raw = idea.fullDescription || idea.shortDescription || '';
  if (!raw.trim()) return 'Click to write notes...';
  return raw
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^- \[[ x]\]\s+/gm, '')
    .replace(/^[-*]\s+/gm, '')
    .replace(/^>\s+/gm, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

export const IdeaCard: React.FC<IdeaCardProps> = ({
  idea,
  onRead,
  onEdit,
  onDelete,
  onDuplicate,
  onChangeStatus,
}) => {
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(false);

  const IconComponent = ICON_MAP[idea.icon] || Lightbulb;
  const statusInfo = STATUS_META[idea.status] || STATUS_META.inbox;
  const priorityInfo = PRIORITY_META[idea.priority] || PRIORITY_META.medium;

  const formattedCreated = new Date(idea.createdAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const previewText = getIdeaPreviewText(idea);

  return (
    <div
      className={`relative rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-4 sm:p-5 flex flex-col justify-between transition-colors duration-200 group ${
        menuOpen ? 'z-30' : 'z-0'
      } ${statusInfo.border}`}
    >
      <div>
        {/* Clean Header: Icon + Quiet Metadata + Menu */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] flex items-center justify-center text-[#36C5F0] shrink-0">
              <IconComponent className="w-4 h-4" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] truncate">
                <span className="truncate">{idea.category}</span>
                <span aria-hidden="true">·</span>
                <span className={`font-medium ${statusInfo.color}`}>{statusInfo.label}</span>
              </div>
            </div>
          </div>

          {/* Quick Actions Menu */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setMenuOpen((prev) => !prev);
              }}
              className="min-h-[36px] min-w-[36px] flex items-center justify-center p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              title="More options"
              aria-label="More options"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={() => setMenuOpen(false)}
                />
                <div className="absolute right-0 top-8 w-44 rounded-xl bg-[#0B0F19] border border-slate-700 shadow-2xl z-30 p-1 text-xs space-y-0.5">
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      onRead(idea);
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg text-left flex items-center gap-2 text-slate-200 hover:bg-[#7C5CFC]/20 hover:text-white transition"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-[#36C5F0]" />
                    <span>Open Note</span>
                  </button>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      onEdit(idea);
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg text-left flex items-center gap-2 text-slate-200 hover:bg-slate-800 transition"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      onDuplicate(idea.id);
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg text-left flex items-center gap-2 text-slate-200 hover:bg-slate-800 transition"
                  >
                    <Copy className="w-3.5 h-3.5 text-amber-400" />
                    <span>Duplicate</span>
                  </button>

                  <div className="border-t border-slate-800 my-1" />

                  {(['inbox', 'to_process', 'in_progress', 'completed', 'archived'] as IdeaStatus[]).map(
                    (st) => {
                      if (st === idea.status) return null;
                      return (
                        <button
                          key={st}
                          onClick={() => {
                            setMenuOpen(false);
                            onChangeStatus(idea.id, st);
                          }}
                          className="w-full px-2.5 py-1 rounded-lg text-left text-[11px] text-slate-300 hover:bg-slate-800 transition"
                        >
                          Move to {STATUS_META[st].label}
                        </button>
                      );
                    }
                  )}

                  <div className="border-t border-slate-800 my-1" />

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setMenuOpen(false);
                      setShowDeleteConfirm(true);
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg text-left flex items-center gap-2 text-rose-400 hover:bg-rose-500/20 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Title */}
        <h3
          onClick={() => onRead(idea)}
          className="text-base font-bold text-[var(--text-primary)] hover:text-[#36C5F0] transition cursor-pointer line-clamp-2 mb-2"
        >
          {idea.title}
        </h3>

        {/* Notes Preview */}
        <p
          onClick={() => onRead(idea)}
          className="text-xs text-[var(--text-secondary)] line-clamp-3 leading-relaxed cursor-pointer mb-4"
        >
          {previewText}
        </p>
      </div>

      {/* Footer: Date, Priority & Open Button */}
      <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
        <div className="flex items-center gap-2 font-mono tabular-nums text-[11px]">
          <span>{formattedCreated}</span>
          {idea.priority !== 'medium' && (
            <>
              <span aria-hidden="true">·</span>
              <span className={priorityInfo.badge}>{priorityInfo.label}</span>
            </>
          )}
        </div>

        <button
          onClick={() => onRead(idea)}
          className="text-xs font-semibold text-[#36C5F0] hover:text-[#7C5CFC] flex items-center gap-1 transition"
        >
          <span>Read</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={() => onDelete(idea.id)}
        title="Delete Idea"
        message={`Are you sure you want to permanently delete "${idea.title}"?`}
        confirmLabel="Delete Idea"
      />
    </div>
  );
};
