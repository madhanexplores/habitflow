import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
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
  Bold,
  Italic,
  List,
  ListOrdered,
  CheckSquare,
  Heading1,
  Heading2,
  Link as LinkIcon,
  Eye,
  EyeOff,
  Save,
} from 'lucide-react';
import { Idea, IdeaCategory, IdeaPriority, IdeaStatus } from '../../types';

interface IdeaFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  ideaToEdit?: Idea | null;
  onSave: (data: {
    title: string;
    fullDescription?: string;
    icon?: string;
    category?: IdeaCategory;
    priority?: IdeaPriority;
    status?: IdeaStatus;
  }) => Promise<void>;
}

const CATEGORIES: IdeaCategory[] = [
  'YouTube Videos',
  'Instagram Reels',
  'Shorts',
  'Entertainment',
  'Tech Content',
  'Business Ideas',
  'Freelance Ideas',
  'Projects',
  'Personal Ideas',
  'Other',
];

const ICONS = [
  { id: 'lightbulb', label: 'Idea', icon: Lightbulb },
  { id: 'video', label: 'Video', icon: Video },
  { id: 'camera', label: 'Reels', icon: Camera },
  { id: 'sparkles', label: 'Spark', icon: Sparkles },
  { id: 'briefcase', label: 'Business', icon: Briefcase },
  { id: 'code', label: 'Code', icon: Code },
  { id: 'laptop', label: 'Tech', icon: Laptop },
  { id: 'pen', label: 'Script', icon: PenTool },
  { id: 'palette', label: 'Design', icon: Palette },
  { id: 'folder', label: 'Project', icon: Folder },
];

const DRAFT_KEY = 'habitflow_draft_idea_v2';

export const IdeaFormModal: React.FC<IdeaFormModalProps> = ({
  isOpen,
  onClose,
  ideaToEdit,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [fullDescription, setFullDescription] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('lightbulb');
  const [category, setCategory] = useState<IdeaCategory>('YouTube Videos');
  const [priority, setPriority] = useState<IdeaPriority>('medium');
  const [status, setStatus] = useState<IdeaStatus>('inbox');

  const [showPreview, setShowPreview] = useState(false);
  const [draftNotice, setDraftNotice] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setShowPreview(false);
    setFormError(null);

    if (ideaToEdit) {
      setTitle(ideaToEdit.title);
      setFullDescription(ideaToEdit.fullDescription || ideaToEdit.shortDescription || '');
      setSelectedIcon(ideaToEdit.icon || 'lightbulb');
      setCategory(ideaToEdit.category || 'YouTube Videos');
      setPriority(ideaToEdit.priority || 'medium');
      setStatus(ideaToEdit.status || 'inbox');
      setDraftNotice(false);
    } else {
      const draft = localStorage.getItem(DRAFT_KEY);
      if (draft) {
        try {
          const parsed = JSON.parse(draft);
          if (parsed.title || parsed.fullDescription) {
            setTitle(parsed.title || '');
            setFullDescription(parsed.fullDescription || '');
            setSelectedIcon(parsed.icon || 'lightbulb');
            setCategory(parsed.category || 'YouTube Videos');
            setPriority(parsed.priority || 'medium');
            setStatus(parsed.status || 'inbox');
            setDraftNotice(true);
            return;
          }
        } catch {
          // ignore
        }
      }

      setTitle('');
      setFullDescription('');
      setSelectedIcon('lightbulb');
      setCategory('YouTube Videos');
      setPriority('medium');
      setStatus('inbox');
      setDraftNotice(false);
    }
  }, [isOpen, ideaToEdit]);

  // Auto-save draft for new ideas
  useEffect(() => {
    if (!isOpen || ideaToEdit) return;

    const timeout = setTimeout(() => {
      if (title.trim() || fullDescription.trim()) {
        localStorage.setItem(
          DRAFT_KEY,
          JSON.stringify({
            title,
            fullDescription,
            icon: selectedIcon,
            category,
            priority,
            status,
          })
        );
      }
    }, 1200);

    return () => clearTimeout(timeout);
  }, [isOpen, ideaToEdit, title, fullDescription, selectedIcon, category, priority, status]);

  if (!isOpen || typeof document === 'undefined') return null;

  const handleClearDraft = () => {
    localStorage.removeItem(DRAFT_KEY);
    setTitle('');
    setFullDescription('');
    setDraftNotice(false);
  };

  const insertFormatting = (prefix: string, suffix = '', defaultText = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = textarea.value.substring(start, end) || defaultText;

    const before = textarea.value.substring(0, start);
    const after = textarea.value.substring(end);

    const replacement = `${prefix}${selected}${suffix}`;
    setFullDescription(`${before}${replacement}${after}`);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + prefix.length,
        start + prefix.length + selected.length
      );
    }, 40);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || submitting) return;

    setSubmitting(true);
    setFormError(null);
    try {
      await onSave({
        title: title.trim(),
        fullDescription: fullDescription.trim(),
        icon: selectedIcon,
        category,
        priority,
        status,
      });

      if (!ideaToEdit) {
        localStorage.removeItem(DRAFT_KEY);
      }
      onClose();
    } catch (err: unknown) {
      console.error('Save idea error:', err);
      setFormError(err instanceof Error ? err.message : 'Failed to save idea. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl h-full sm:h-auto sm:max-h-[90vh] sm:rounded-2xl bg-[#0F1424] border border-[var(--border-subtle)] shadow-2xl flex flex-col text-[#F5F7FF] overflow-hidden my-auto">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-3 bg-[#080B12]/70 shrink-0">
          <div className="flex items-center gap-2.5">
            <Lightbulb className="w-5 h-5 text-[#36C5F0]" />
            <h2 className="text-base sm:text-lg font-bold text-white">
              {ideaToEdit ? 'Edit Idea' : 'New Idea'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {draftNotice && !ideaToEdit && (
              <button
                type="button"
                onClick={handleClearDraft}
                className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs hover:bg-amber-500/25 transition"
              >
                Clear Draft
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {formError && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
              {formError}
            </div>
          )}
          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Title <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. 5 System Design Mistakes (YouTube Video)"
              className="w-full px-4 py-2.5 rounded-xl bg-[#080B12] border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#7C5CFC] transition"
            />
          </div>

          {/* Category, Priority, Status */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as IdeaCategory)}
                className="w-full px-3 py-2 rounded-xl bg-[#080B12] border border-slate-700 text-xs text-white focus:outline-none focus:border-[#7C5CFC]"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat} className="bg-slate-900">
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as IdeaPriority)}
                className="w-full px-3 py-2 rounded-xl bg-[#080B12] border border-slate-700 text-xs text-white focus:outline-none focus:border-[#7C5CFC]"
              >
                <option value="urgent" className="bg-slate-900">Urgent</option>
                <option value="high" className="bg-slate-900">High</option>
                <option value="medium" className="bg-slate-900">Medium</option>
                <option value="low" className="bg-slate-900">Low</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as IdeaStatus)}
                className="w-full px-3 py-2 rounded-xl bg-[#080B12] border border-slate-700 text-xs text-white focus:outline-none focus:border-[#7C5CFC]"
              >
                <option value="inbox" className="bg-slate-900">Inbox</option>
                <option value="to_process" className="bg-slate-900">To Process</option>
                <option value="in_progress" className="bg-slate-900">In Progress</option>
                <option value="completed" className="bg-slate-900">Completed</option>
                <option value="archived" className="bg-slate-900">Archived</option>
              </select>
            </div>
          </div>

          {/* Compact Single-Row Icon Picker */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Icon
            </label>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {ICONS.map((item) => {
                const Icon = item.icon;
                const isSelected = selectedIcon === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedIcon(item.id)}
                    title={item.label}
                    className={`min-h-[36px] px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 text-xs shrink-0 transition ${
                      isSelected
                        ? 'bg-[#7C5CFC] text-white'
                        : 'bg-[#080B12] text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Notes / Full Description */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-300">
                Notes & Outline
              </label>

              <button
                type="button"
                onClick={() => setShowPreview((prev) => !prev)}
                className="text-xs text-[#36C5F0] hover:underline flex items-center gap-1"
              >
                {showPreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showPreview ? 'Edit' : 'Preview'}</span>
              </button>
            </div>

            {!showPreview && (
              <div className="flex items-center flex-wrap gap-1 p-1.5 rounded-t-xl bg-[#080B12] border border-slate-700 border-b-0">
                <button
                  type="button"
                  onClick={() => insertFormatting('# ', '', 'Heading')}
                  className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white"
                  title="Heading 1"
                >
                  <Heading1 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting('## ', '', 'Subheading')}
                  className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white"
                  title="Heading 2"
                >
                  <Heading2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting('**', '**', 'bold')}
                  className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white"
                  title="Bold"
                >
                  <Bold className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting('*', '*', 'italic')}
                  className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white"
                  title="Italic"
                >
                  <Italic className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting('- ', '', 'List item')}
                  className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white"
                  title="Bullet list"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting('1. ', '', 'Step')}
                  className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white"
                  title="Numbered list"
                >
                  <ListOrdered className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting('- [ ] ', '', 'Task')}
                  className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white"
                  title="Checklist"
                >
                  <CheckSquare className="w-3.5 h-3.5 text-[#35D49A]" />
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting('[', '](https://)', 'Link')}
                  className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white"
                  title="Link"
                >
                  <LinkIcon className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {showPreview ? (
              <div className="p-4 rounded-xl bg-[#080B12] border border-slate-700 min-h-[200px] max-h-80 overflow-y-auto text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">
                {fullDescription || 'Nothing written yet.'}
              </div>
            ) : (
              <textarea
                ref={textareaRef}
                rows={8}
                value={fullDescription}
                onChange={(e) => setFullDescription(e.target.value)}
                placeholder="Write your idea notes, script outline, or checklist here..."
                className="w-full px-4 py-3 rounded-b-xl bg-[#080B12] border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#7C5CFC] leading-relaxed resize-y"
              />
            )}
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 transition"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting || !title.trim()}
              className="min-h-[40px] px-5 py-2 rounded-xl bg-[#7C5CFC] hover:bg-[#6848F2] text-white text-xs font-bold flex items-center gap-2 transition disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{submitting ? 'Saving...' : ideaToEdit ? 'Save Changes' : 'Save Idea'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
