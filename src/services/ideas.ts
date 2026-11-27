import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  updateDoc,
  deleteField,
  onSnapshot,
} from 'firebase/firestore';
import { db, handleFirestoreError, logFirestoreError, OperationType, sanitizeFirestoreData } from './firebase';
import { Idea, IdeaCategory, IdeaPriority, IdeaStatus, StatusHistoryEntry } from '../types';

export function subscribeToIdeas(
  userId: string,
  onUpdate: (ideas: Idea[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const collectionPath = `users/${userId}/ideas`;
  const ideasCol = collection(db, 'users', userId, 'ideas');

  const unsubscribe = onSnapshot(
    ideasCol,
    (snapshot) => {
      const ideas: Idea[] = [];
      snapshot.forEach((docSnap) => {
        ideas.push(docSnap.data() as Idea);
      });

      // Sort by updatedAt descending (newest activity first)
      ideas.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));

      onUpdate(ideas);
    },
    (error) => {
      logFirestoreError(error, OperationType.GET, collectionPath);
      if (onError) onError(error);
    }
  );

  return unsubscribe;
}

export async function createIdea(
  userId: string,
  data: {
    title: string;
    shortDescription?: string;
    fullDescription?: string;
    logoUrl?: string;
    icon?: string;
    category?: IdeaCategory;
    tags?: string[];
    priority?: IdeaPriority;
    status?: IdeaStatus;
  }
): Promise<Idea> {
  const ideaId = `idea_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const path = `users/${userId}/ideas/${ideaId}`;
  const now = new Date().toISOString();

  const initialStatus: IdeaStatus = data.status || 'inbox';
  const initialHistory: StatusHistoryEntry[] = [
    {
      status: initialStatus,
      timestamp: now,
      note: 'Idea captured in notebook',
    },
  ];

  const newIdea: Idea = {
    id: ideaId,
    userId,
    title: data.title.trim(),
    shortDescription: data.shortDescription?.trim() || '',
    fullDescription: data.fullDescription || '',
    logoUrl: data.logoUrl || '',
    icon: data.icon || 'lightbulb',
    category: data.category || ('YouTube Videos' as any),
    tags: data.tags || [],
    priority: data.priority || 'medium',
    status: initialStatus,
    createdAt: now,
    updatedAt: now,
    statusHistory: initialHistory,
  };

  if (initialStatus === 'in_progress') {
    newIdea.startedAt = now;
  }
  if (initialStatus === 'completed') {
    newIdea.completedAt = now;
  }

  try {
    const docRef = doc(db, 'users', userId, 'ideas', ideaId);
    await setDoc(docRef, sanitizeFirestoreData(newIdea));
    return newIdea;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateIdea(
  userId: string,
  ideaId: string,
  updates: Partial<Idea>
): Promise<void> {
  const path = `users/${userId}/ideas/${ideaId}`;
  const now = new Date().toISOString();

  try {
    const docRef = doc(db, 'users', userId, 'ideas', ideaId);
    const sanitized = sanitizeFirestoreData({
      ...updates,
      updatedAt: now,
    });
    await updateDoc(docRef, sanitized);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function changeIdeaStatus(
  userId: string,
  ideaId: string,
  newStatus: IdeaStatus,
  currentIdea: Idea,
  note?: string
): Promise<void> {
  if (currentIdea.status === newStatus) return;

  const now = new Date().toISOString();
  const newHistoryEntry: StatusHistoryEntry = {
    status: newStatus,
    timestamp: now,
    note: note || `Status shifted from ${currentIdea.status.replace('_', ' ')} to ${newStatus.replace('_', ' ')}`,
  };

  const statusHistory = [...(currentIdea.statusHistory || []), newHistoryEntry];

  const updates: Record<string, unknown> = {
    status: newStatus,
    statusHistory,
    updatedAt: now,
  };

  if (newStatus === 'in_progress' && !currentIdea.startedAt) {
    updates.startedAt = now;
  }

  if (newStatus === 'completed') {
    updates.completedAt = now;
  } else if (currentIdea.status === 'completed') {
    // Reopening completed idea clears completion timestamp
    updates.completedAt = deleteField();
  }

  if (newStatus === 'archived') {
    updates.archivedAt = now;
  }

  await updateIdea(userId, ideaId, updates as Partial<Idea>);
}

export async function reopenIdea(
  userId: string,
  ideaId: string,
  currentIdea: Idea,
  targetStatus: IdeaStatus = 'in_progress'
): Promise<void> {
  await changeIdeaStatus(
    userId,
    ideaId,
    targetStatus,
    currentIdea,
    'Idea reopened for further iteration and execution'
  );
}

export async function deleteIdea(userId: string, ideaId: string): Promise<void> {
  const path = `users/${userId}/ideas/${ideaId}`;
  try {
    const docRef = doc(db, 'users', userId, 'ideas', ideaId);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function duplicateIdea(userId: string, idea: Idea): Promise<Idea> {
  return await createIdea(userId, {
    title: `${idea.title} (Copy)`,
    shortDescription: idea.shortDescription,
    fullDescription: idea.fullDescription,
    logoUrl: idea.logoUrl,
    icon: idea.icon,
    category: idea.category,
    tags: [...idea.tags],
    priority: idea.priority,
    status: 'inbox',
  });
}
