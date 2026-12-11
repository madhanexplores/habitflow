import React, { useState, useMemo } from 'react';
import {
  Lightbulb,
  Plus,
  Search,
  Grid,
  Kanban,
  FileText,
} from 'lucide-react';
import { useIdeas } from '../../context/IdeaContext';
import { Idea, IdeaStatus } from '../../types';
import { IdeaCard } from './IdeaCard';
import { IdeaFormModal } from './IdeaFormModal';
import { IdeaNotebookReaderModal } from './IdeaNotebookReaderModal';
import { IdeaKanbanBoard } from './IdeaKanbanBoard';
import { CompletedIdeasWeeklyReport } from './CompletedIdeasWeeklyReport';

interface IdeasWorkspaceProps {
  title?: string;
  subtitle?: string;
  compactHeader?: boolean;
}

export const IdeasWorkspace: React.FC<IdeasWorkspaceProps> = ({
  title = 'Ideas',
  subtitle = 'Capture and organize your video, content, and project ideas.',
  compactHeader = false,
}) => {
  const {
    ideas,
    stats,
    addIdea,
    editIdea,
    deleteIdea,
    changeStatus,
    reopenIdea,
    duplicateIdea,
  } = useIdeas();

  const [viewMode, setViewMode] = useState<'notebook' | 'kanban' | 'report'>('notebook');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingIdea, setEditingIdea] = useState<Idea | null>(null);
  const [readingIdea, setReadingIdea] = useState<Idea | null>(null);
  const [initialStatusForNew, setInitialStatusForNew] = useState<IdeaStatus>('inbox');

  const filteredIdeas = useMemo(() => {
    return ideas
      .filter((idea) => {
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchesTitle = idea.title.toLowerCase().includes(q);
          const matchesFull = idea.fullDescription?.toLowerCase().includes(q);
          if (!matchesTitle && !matchesFull) {
            return false;
          }
        }

        if (selectedCategory !== 'all' && idea.category !== selectedCategory) {
          return false;
        }

        if (viewMode === 'notebook' && selectedStatus !== 'all' && idea.status !== selectedStatus) {
          return false;
        }

        return true;
      })
      .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
  }, [ideas, searchQuery, selectedCategory, selectedStatus, viewMode]);

  const handleOpenNew = (defaultStatus: IdeaStatus = 'inbox') => {
    setEditingIdea(null);
    setInitialStatusForNew(defaultStatus);
    setIsFormModalOpen(true);
  };

  const handleEdit = (idea: Idea) => {
    setEditingIdea(idea);
    setIsFormModalOpen(true);
  };

  const handleRead = (idea: Idea) => {
    setReadingIdea(idea);
  };

  const activeReadingIdea = useMemo(() => {
    if (!readingIdea) return null;
    return ideas.find((i) => i.id === readingIdea.id) || readingIdea;
  }, [ideas, readingIdea]);

  const handleStatFilterClick = (statusFilter: string) => {
    setSelectedStatus(statusFilter);
    if (viewMode === 'report') {
      setViewMode('notebook');
    }
  };

  return (
    <div className="space-y-5">
      {/* Clean Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1
            className={`${
              compactHeader ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'
            } font-bold text-[var(--text-primary)] tracking-tight flex items-center gap-2.5`}
          >
            <Lightbulb className="w-6 h-6 text-[#FFB454] shrink-0" />
            <span>{title}</span>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
            {subtitle}
          </p>
        </div>

        <button
          onClick={() => handleOpenNew('inbox')}
          className="min-h-[40px] px-4 py-2 rounded-xl bg-[#7C5CFC] hover:bg-[#6848F2] text-white font-semibold text-xs flex items-center gap-2 self-start sm:self-auto shrink-0 transition"
        >
          <Plus className="w-4 h-4" />
          <span>New Idea</span>
        </button>
      </div>

      {/* Simple 4-Metric Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => handleStatFilterClick('all')}
          className={`p-3.5 rounded-2xl border text-left transition ${
            selectedStatus === 'all' && viewMode === 'notebook'
              ? 'bg-[var(--bg-card)] border-[#7C5CFC]/60'
              : 'bg-[var(--bg-card)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
          }`}
        >
          <span className="text-xs text-[var(--text-secondary)] block">Total</span>
          <span className="text-2xl font-bold font-mono-num text-[var(--text-primary)] mt-0.5 block">
            {stats.total}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleStatFilterClick('inbox')}
          className={`p-3.5 rounded-2xl border text-left transition ${
            selectedStatus === 'inbox' && viewMode === 'notebook'
              ? 'bg-[var(--bg-card)] border-sky-500/60'
              : 'bg-[var(--bg-card)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
          }`}
        >
          <span className="text-xs text-[var(--text-secondary)] block">Inbox</span>
          <span className="text-2xl font-bold font-mono-num text-[var(--accent-cyan-text)] mt-0.5 block">
            {stats.inbox}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleStatFilterClick('in_progress')}
          className={`p-3.5 rounded-2xl border text-left transition ${
            selectedStatus === 'in_progress' && viewMode === 'notebook'
              ? 'bg-[var(--bg-card)] border-[#36C5F0]/60'
              : 'bg-[var(--bg-card)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
          }`}
        >
          <span className="text-xs text-[var(--text-secondary)] block">In Progress</span>
          <span className="text-2xl font-bold font-mono-num text-[var(--accent-primary-text)] mt-0.5 block">
            {stats.inProgress}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleStatFilterClick('completed')}
          className={`p-3.5 rounded-2xl border text-left transition ${
            selectedStatus === 'completed' && viewMode === 'notebook'
              ? 'bg-[var(--bg-card)] border-[#35D49A]/60'
              : 'bg-[var(--bg-card)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
          }`}
        >
          <span className="text-xs text-[var(--text-secondary)] block">Completed</span>
          <span className="text-2xl font-bold font-mono-num text-[var(--accent-success-text)] mt-0.5 block">
            {stats.completed}
          </span>
        </button>
      </div>

      {/* View Switcher & Simple Search/Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* View Tabs */}
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs font-semibold self-start">
          <button
            type="button"
            onClick={() => setViewMode('notebook')}
            className={`min-h-[36px] px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 whitespace-nowrap transition ${
              viewMode === 'notebook'
                ? 'bg-[#7C5CFC] text-white'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span>Notes</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('kanban')}
            className={`min-h-[36px] px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 whitespace-nowrap transition ${
              viewMode === 'kanban'
                ? 'bg-[#7C5CFC] text-white'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Kanban className="w-3.5 h-3.5" />
            <span>Board</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('report')}
            className={`min-h-[36px] px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 whitespace-nowrap transition ${
              viewMode === 'report'
                ? 'bg-[#7C5CFC] text-white'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Weekly Report</span>
          </button>
        </div>

        {/* Search & Filter */}
        {viewMode !== 'report' && (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-1 lg:max-w-xl min-w-0">
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ideas..."
                className="w-full pl-9 pr-8 py-2 rounded-xl bg-[var(--bg-input)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#7C5CFC] transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] text-xs font-bold"
                >
                  ×
                </button>
              )}
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 rounded-xl bg-[var(--bg-input)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[#7C5CFC]"
            >
              <option value="all">All Categories</option>
              <option value="YouTube Videos">YouTube Videos</option>
              <option value="Instagram Reels">Instagram Reels</option>
              <option value="Shorts">Shorts</option>
              <option value="Entertainment">Entertainment</option>
              <option value="Tech Content">Tech Content</option>
              <option value="Business Ideas">Business Ideas</option>
              <option value="Freelance Ideas">Freelance Ideas</option>
              <option value="Projects">Projects</option>
              <option value="Personal Ideas">Personal Ideas</option>
              <option value="Other">Other</option>
            </select>

            {viewMode === 'notebook' && (
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-3 py-2 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs text-slate-300 focus:outline-none focus:border-[#7C5CFC]"
              >
                <option value="all">All Statuses</option>
                <option value="inbox">Inbox</option>
                <option value="to_process">To Process</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="archived">Archived</option>
              </select>
            )}
          </div>
        )}
      </div>

      {/* View Content */}
      {viewMode === 'notebook' && (
        <div>
          {filteredIdeas.length === 0 ? (
            <div className="py-14 text-center rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-3">
              <Lightbulb className="w-10 h-10 text-slate-600 mx-auto" />
              <h3 className="text-sm font-bold text-white">No ideas found</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Start capturing your video scripts, reels, or project thoughts.
              </p>
              <button
                onClick={() => handleOpenNew('inbox')}
                className="px-4 py-2 rounded-xl bg-[#7C5CFC] text-white text-xs font-semibold hover:bg-[#6848F2] transition"
              >
                + New Idea
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredIdeas.map((idea) => (
                <IdeaCard
                  key={idea.id}
                  idea={idea}
                  onRead={handleRead}
                  onEdit={handleEdit}
                  onDelete={deleteIdea}
                  onDuplicate={duplicateIdea}
                  onChangeStatus={changeStatus}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {viewMode === 'kanban' && (
        <IdeaKanbanBoard
          ideas={filteredIdeas}
          onRead={handleRead}
          onEdit={handleEdit}
          onDelete={deleteIdea}
          onAddInColumn={handleOpenNew}
          onChangeStatus={changeStatus}
          onReopen={reopenIdea}
        />
      )}

      {viewMode === 'report' && (
        <CompletedIdeasWeeklyReport
          ideas={ideas}
          onRead={handleRead}
          onEdit={handleEdit}
          onReopen={reopenIdea}
        />
      )}

      {/* Create / Edit Modal */}
      <IdeaFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        ideaToEdit={editingIdea}
        onSave={async (data) => {
          if (editingIdea) {
            await editIdea(editingIdea.id, data);
          } else {
            await addIdea({
              ...data,
              status: data.status || initialStatusForNew,
            });
          }
          setIsFormModalOpen(false);
        }}
      />

      {/* Notebook Reader Modal */}
      <IdeaNotebookReaderModal
        isOpen={!!activeReadingIdea}
        onClose={() => setReadingIdea(null)}
        idea={activeReadingIdea}
        ideas={filteredIdeas}
        onEdit={handleEdit}
        onDelete={deleteIdea}
        onDuplicate={duplicateIdea}
        onChangeStatus={changeStatus}
        onReopen={reopenIdea}
        onSelectIdea={(nextIdea) => setReadingIdea(nextIdea)}
      />
    </div>
  );
};
