import React, { useState } from 'react';
import {
  Inbox,
  Clock,
  PlayCircle,
  CheckCircle2,
  Plus,
  Sparkles,
  ArrowRight,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { Idea, IdeaStatus } from '../../types';
import { ICON_MAP, PRIORITY_META, getIdeaPreviewText } from './IdeaCard';
import { ConfirmDialog } from '../common/ConfirmDialog';

interface IdeaKanbanBoardProps {
  ideas: Idea[];
  onRead: (idea: Idea) => void;
  onEdit: (idea: Idea) => void;
  onDelete?: (ideaId: string) => void;
  onAddInColumn: (status: IdeaStatus) => void;
  onChangeStatus: (ideaId: string, status: IdeaStatus) => void;
  onReopen: (ideaId: string) => void;
}

interface ColumnDef {
  status: IdeaStatus;
  label: string;
  icon: React.ElementType;
  accent: string;
  borderAccent: string;
  bgTint: string;
}

const COLUMNS: ColumnDef[] = [
  {
    status: 'inbox',
    label: 'Inbox',
    icon: Inbox,
    accent: 'text-sky-400',
    borderAccent: 'border-sky-500/40',
    bgTint: 'bg-sky-500/5',
  },
  {
    status: 'to_process',
    label: 'To Process',
    icon: Clock,
    accent: 'text-amber-400',
    borderAccent: 'border-amber-500/40',
    bgTint: 'bg-amber-500/5',
  },
  {
    status: 'in_progress',
    label: 'In Progress',
    icon: PlayCircle,
    accent: 'text-[#7C5CFC]',
    borderAccent: 'border-[#7C5CFC]/40',
    bgTint: 'bg-[#7C5CFC]/5',
  },
  {
    status: 'completed',
    label: 'Completed',
    icon: CheckCircle2,
    accent: 'text-[#35D49A]',
    borderAccent: 'border-[#35D49A]/40',
    bgTint: 'bg-[#35D49A]/5',
  },
];

export const IdeaKanbanBoard: React.FC<IdeaKanbanBoardProps> = ({
  ideas,
  onRead,
  onDelete,
  onAddInColumn,
  onChangeStatus,
  onReopen,
}) => {
  const [draggedIdeaId, setDraggedIdeaId] = useState<string | null>(null);
  const [activeDropColumn, setActiveDropColumn] = useState<IdeaStatus | null>(null);
  const [ideaToDelete, setIdeaToDelete] = useState<Idea | null>(null);

  const handleDragStart = (e: React.DragEvent, ideaId: string) => {
    e.dataTransfer.setData('text/plain', ideaId);
    setDraggedIdeaId(ideaId);
  };

  const handleDragOver = (e: React.DragEvent, colStatus: IdeaStatus) => {
    e.preventDefault();
    if (activeDropColumn !== colStatus) {
      setActiveDropColumn(colStatus);
    }
  };

  const handleDragLeave = () => {
    setActiveDropColumn(null);
  };

  const handleDrop = (e: React.DragEvent, targetStatus: IdeaStatus) => {
    e.preventDefault();
    setActiveDropColumn(null);
    const ideaId = e.dataTransfer.getData('text/plain') || draggedIdeaId;
    if (ideaId) {
      onChangeStatus(ideaId, targetStatus);
    }
    setDraggedIdeaId(null);
  };

  return (
    <div className="overflow-x-auto pb-4 pt-1">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 min-w-0 lg:min-w-[920px]">
        {COLUMNS.map((col) => {
          const colIdeas = ideas.filter((i) => i.status === col.status);
          const ColIcon = col.icon;
          const isDropActive = activeDropColumn === col.status;

          return (
            <div
              key={col.status}
              onDragOver={(e) => handleDragOver(e, col.status)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, col.status)}
              className={`rounded-2xl bg-[#0C101D] border transition-colors duration-200 flex flex-col min-h-[220px] lg:min-h-[480px] ${
                isDropActive
                  ? `${col.borderAccent} ring-2 ring-[#7C5CFC]/40 ${col.bgTint}`
                  : 'border-[var(--border-subtle)]'
              }`}
            >
              {/* Column Header */}
              <div className="p-3.5 border-b border-slate-800/80 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ColIcon className={`w-4 h-4 ${col.accent}`} />
                  <span className="text-xs font-bold text-white">
                    {col.label}
                  </span>
                  <span className="text-xs font-mono tabular-nums text-slate-400">
                    {colIdeas.length}
                  </span>
                </div>

                <button
                  onClick={() => onAddInColumn(col.status)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                  title={`Add idea to ${col.label}`}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Card List */}
              <div className="flex-1 p-3 space-y-3 overflow-y-auto max-h-[650px]">
                {colIdeas.length === 0 ? (
                  <div className="h-32 rounded-xl border border-dashed border-slate-800/80 flex flex-col items-center justify-center p-4 text-center text-slate-500 text-xs">
                    <span>Empty</span>
                    <button
                      onClick={() => onAddInColumn(col.status)}
                      className="text-[#36C5F0] hover:underline text-xs mt-1 font-medium"
                    >
                      + Add idea
                    </button>
                  </div>
                ) : (
                  colIdeas.map((idea) => {
                    const IconComp = ICON_MAP[idea.icon] || Sparkles;
                    const priorityInfo = PRIORITY_META[idea.priority] || PRIORITY_META.medium;
                    const preview = getIdeaPreviewText(idea);

                    return (
                      <div
                        key={idea.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, idea.id)}
                        className="p-3.5 rounded-xl bg-[var(--bg-card)] border border-slate-800/90 hover:border-[#7C5CFC]/40 cursor-grab active:cursor-grabbing transition space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <IconComp className="w-3.5 h-3.5 text-[#36C5F0] shrink-0" />
                            <span className="text-[11px] text-slate-400 truncate">
                              {idea.category}
                            </span>
                          </div>

                          <select
                            value={idea.status}
                            onChange={(e) =>
                              onChangeStatus(idea.id, e.target.value as IdeaStatus)
                            }
                            className="text-[11px] bg-slate-900 border border-slate-800 rounded-lg px-1.5 py-0.5 text-slate-300 focus:outline-none focus:border-[#7C5CFC]"
                            title="Move status"
                          >
                            <option value="inbox">Inbox</option>
                            <option value="to_process">To Process</option>
                            <option value="in_progress">In Progress</option>
                            <option value="completed">Completed</option>
                            <option value="archived">Archived</option>
                          </select>
                        </div>

                        <h4
                          onClick={() => onRead(idea)}
                          className="text-xs font-bold text-white hover:text-[#36C5F0] transition cursor-pointer line-clamp-2 leading-snug"
                        >
                          {idea.title}
                        </h4>

                        <p
                          onClick={() => onRead(idea)}
                          className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed cursor-pointer"
                        >
                          {preview}
                        </p>

                        <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
                          <span className={`font-mono tabular-nums ${priorityInfo.badge}`}>
                            {priorityInfo.label}
                          </span>

                          <div className="flex items-center gap-2">
                            {idea.status === 'completed' && (
                              <button
                                onClick={() => onReopen(idea.id)}
                                className="text-emerald-400 hover:underline flex items-center gap-1 text-[11px] font-medium"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>Reopen</span>
                              </button>
                            )}

                            {onDelete && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setIdeaToDelete(idea);
                                }}
                                className="p-1 rounded text-slate-500 hover:text-rose-400 transition"
                                title="Delete idea"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}

                            <button
                              onClick={() => onRead(idea)}
                              className="text-[#36C5F0] hover:text-[#7C5CFC] font-semibold flex items-center gap-1 transition"
                            >
                              <span>Open</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      <ConfirmDialog
        isOpen={!!ideaToDelete}
        onClose={() => setIdeaToDelete(null)}
        onConfirm={() => {
          if (ideaToDelete && onDelete) {
            onDelete(ideaToDelete.id);
          }
        }}
        title="Delete Idea"
        message={ideaToDelete ? `Are you sure you want to permanently delete "${ideaToDelete.title}"?` : ''}
        confirmLabel="Delete Idea"
      />
    </div>
  );
};
