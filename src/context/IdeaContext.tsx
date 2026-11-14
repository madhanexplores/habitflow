import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from 'react';
import confetti from 'canvas-confetti';
import { useAuth } from './AuthContext';
import { Idea, IdeaCategory, IdeaPriority, IdeaStatus } from '../types';
import {
  subscribeToIdeas,
  createIdea as apiCreateIdea,
  updateIdea as apiUpdateIdea,
  deleteIdea as apiDeleteIdea,
  changeIdeaStatus as apiChangeIdeaStatus,
  reopenIdea as apiReopenIdea,
  duplicateIdea as apiDuplicateIdea,
} from '../services/ideas';
import { getInitialDemoIdeas } from '../utils/demoData';

interface IdeaStats {
  total: number;
  inbox: number;
  toProcess: number;
  inProgress: number;
  completed: number;
  archived: number;
  completedThisWeek: number;
}

interface IdeaContextType {
  ideas: Idea[];
  loadingIdeas: boolean;
  stats: IdeaStats;
  addIdea: (data: {
    title: string;
    shortDescription?: string;
    fullDescription?: string;
    logoUrl?: string;
    icon?: string;
    category?: IdeaCategory;
    tags?: string[];
    priority?: IdeaPriority;
    status?: IdeaStatus;
  }) => Promise<Idea | undefined>;
  editIdea: (ideaId: string, updates: Partial<Idea>) => Promise<void>;
  deleteIdea: (ideaId: string) => Promise<void>;
  changeStatus: (ideaId: string, newStatus: IdeaStatus, note?: string) => Promise<void>;
  reopenIdea: (ideaId: string, targetStatus?: IdeaStatus) => Promise<void>;
  duplicateIdea: (ideaId: string) => Promise<Idea | undefined>;
}

const IdeaContext = createContext<IdeaContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'habitflow_ideas_demo_v1';

function playCompletionChime() {
  try {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    const now = ctx.currentTime;
    osc.frequency.setValueAtTime(587.33, now); // D5
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.1); // A5
    osc.frequency.exponentialRampToValueAtTime(1174.66, now + 0.22); // D6

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.4);
  } catch {
    // Ignore audio context errors if blocked by browser policy
  }
}

export const IdeaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, isDemoMode } = useAuth();
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loadingIdeas, setLoadingIdeas] = useState(true);

  // Load demo ideas or subscribe to live Firestore
  useEffect(() => {
    if (isDemoMode || !currentUser) {
      try {
        const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (stored) {
          setIdeas(JSON.parse(stored));
        } else {
          const initial = getInitialDemoIdeas();
          setIdeas(initial);
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(initial));
        }
      } catch {
        setIdeas(getInitialDemoIdeas());
      }
      setLoadingIdeas(false);
      return;
    }

    setLoadingIdeas(true);
    const unsubscribe = subscribeToIdeas(
      currentUser.uid,
      (liveIdeas) => {
        setIdeas(liveIdeas);
        setLoadingIdeas(false);
      },
      (error) => {
        console.warn('Firestore ideas subscription issue, falling back to local cache:', error);
        setLoadingIdeas(false);
      }
    );

    return () => unsubscribe();
  }, [currentUser, isDemoMode]);

  const persistDemoIdeas = useCallback((updated: Idea[]) => {
    setIdeas(updated);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore quota
    }
  }, []);

  // Compute Idea Statistics
  const stats = useMemo<IdeaStats>(() => {
    const total = ideas.length;
    let inbox = 0;
    let toProcess = 0;
    let inProgress = 0;
    let completed = 0;
    let archived = 0;
    let completedThisWeek = 0;

    const oneWeekAgoMs = Date.now() - 7 * 86400000;

    ideas.forEach((idea) => {
      switch (idea.status) {
        case 'inbox':
          inbox++;
          break;
        case 'to_process':
          toProcess++;
          break;
        case 'in_progress':
          inProgress++;
          break;
        case 'completed':
          completed++;
          if (idea.completedAt) {
            const cTime = new Date(idea.completedAt).getTime();
            if (cTime >= oneWeekAgoMs) {
              completedThisWeek++;
            }
          }
          break;
        case 'archived':
          archived++;
          break;
      }
    });

    return {
      total,
      inbox,
      toProcess,
      inProgress,
      completed,
      archived,
      completedThisWeek,
    };
  }, [ideas]);

  // Add Idea
  const addIdea = useCallback(
    async (data: {
      title: string;
      shortDescription?: string;
      fullDescription?: string;
      logoUrl?: string;
      icon?: string;
      category?: IdeaCategory;
      tags?: string[];
      priority?: IdeaPriority;
      status?: IdeaStatus;
    }) => {
      if (!data.title.trim()) return;

      if (isDemoMode || !currentUser) {
        const now = new Date().toISOString();
        const initialStatus = data.status || 'inbox';
        const newIdea: Idea = {
          id: `demo_idea_${Date.now()}`,
          userId: 'demo_commander',
          title: data.title.trim(),
          shortDescription: data.shortDescription?.trim() || '',
          fullDescription: data.fullDescription || '',
          logoUrl: data.logoUrl || '',
          icon: data.icon || 'lightbulb',
          category: data.category || 'Content Creation' as any,
          tags: data.tags || [],
          priority: data.priority || 'medium',
          status: initialStatus,
          createdAt: now,
          updatedAt: now,
          startedAt: initialStatus === 'in_progress' ? now : undefined,
          completedAt: initialStatus === 'completed' ? now : undefined,
          statusHistory: [
            {
              status: initialStatus,
              timestamp: now,
              note: 'Idea captured in notebook',
            },
          ],
        };
        const updated = [newIdea, ...ideas];
        persistDemoIdeas(updated);
        return newIdea;
      }

      return await apiCreateIdea(currentUser.uid, data);
    },
    [currentUser, isDemoMode, persistDemoIdeas, ideas]
  );

  // Edit Idea
  const editIdea = useCallback(
    async (ideaId: string, updates: Partial<Idea>) => {
      if (isDemoMode || !currentUser) {
        const now = new Date().toISOString();
        const updated = ideas.map((i) =>
          i.id === ideaId ? { ...i, ...updates, updatedAt: now } : i
        );
        persistDemoIdeas(updated);
        return;
      }
      await apiUpdateIdea(currentUser.uid, ideaId, updates);
    },
    [currentUser, isDemoMode, persistDemoIdeas, ideas]
  );

  // Delete Idea
  const deleteIdea = useCallback(
    async (ideaId: string) => {
      if (isDemoMode || !currentUser) {
        const updated = ideas.filter((i) => i.id !== ideaId);
        persistDemoIdeas(updated);
        return;
      }
      await apiDeleteIdea(currentUser.uid, ideaId);
    },
    [currentUser, isDemoMode, persistDemoIdeas, ideas]
  );

  // Change Status
  const changeStatus = useCallback(
    async (ideaId: string, newStatus: IdeaStatus, note?: string) => {
      const current = ideas.find((i) => i.id === ideaId);
      if (!current || current.status === newStatus) return;

      if (newStatus === 'completed') {
        playCompletionChime();
        try {
          confetti({
            particleCount: 36,
            spread: 60,
            origin: { y: 0.7 },
            colors: ['#7C5CFC', '#36C5F0', '#35D49A', '#FFB454'],
            disableForReducedMotion: true,
          });
        } catch {
          // ignore
        }
      }

      if (isDemoMode || !currentUser) {
        const now = new Date().toISOString();
        const newHistory = [
          ...(current.statusHistory || []),
          {
            status: newStatus,
            timestamp: now,
            note: note || `Shifted to ${newStatus.replace('_', ' ')}`,
          },
        ];

        const updated = ideas.map((i) => {
          if (i.id !== ideaId) return i;
          return {
            ...i,
            status: newStatus,
            statusHistory: newHistory,
            updatedAt: now,
            startedAt: newStatus === 'in_progress' && !i.startedAt ? now : i.startedAt,
            completedAt: newStatus === 'completed' ? now : (i.status === 'completed' ? undefined : i.completedAt),
            archivedAt: newStatus === 'archived' ? now : i.archivedAt,
          };
        });
        persistDemoIdeas(updated);
        return;
      }

      await apiChangeIdeaStatus(currentUser.uid, ideaId, newStatus, current, note);
    },
    [currentUser, isDemoMode, persistDemoIdeas, ideas]
  );

  // Reopen Idea
  const reopenIdea = useCallback(
    async (ideaId: string, targetStatus: IdeaStatus = 'in_progress') => {
      await changeStatus(
        ideaId,
        targetStatus,
        'Idea reopened for further iteration and execution'
      );
    },
    [changeStatus]
  );

  // Duplicate Idea
  const duplicateIdea = useCallback(
    async (ideaId: string) => {
      const current = ideas.find((i) => i.id === ideaId);
      if (!current) return;

      return await addIdea({
        title: `${current.title} (Copy)`,
        shortDescription: current.shortDescription,
        fullDescription: current.fullDescription,
        logoUrl: current.logoUrl,
        icon: current.icon,
        category: current.category,
        tags: [...current.tags],
        priority: current.priority,
        status: 'inbox',
      });
    },
    [ideas, addIdea]
  );

  return (
    <IdeaContext.Provider
      value={{
        ideas,
        loadingIdeas,
        stats,
        addIdea,
        editIdea,
        deleteIdea,
        changeStatus,
        reopenIdea,
        duplicateIdea,
      }}
    >
      {children}
    </IdeaContext.Provider>
  );
};

export function useIdeas() {
  const context = useContext(IdeaContext);
  if (!context) {
    throw new Error('useIdeas must be used within an IdeaProvider');
  }
  return context;
}
