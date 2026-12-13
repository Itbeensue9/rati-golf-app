// The app's "memory" while it runs. For the prototype it starts from sample
// data and keeps changes in memory. Later each action here becomes a call
// to Supabase (posts, answers, votes) and RevenueCat (membership).
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import * as sample from '../data/sample';
import type { Answer, Lesson, Post, Profile, Tier } from '../data/types';

type Store = {
  me: Profile;
  tier: Tier;
  coachMode: boolean;
  posts: Post[];
  answers: Answer[];
  votedIds: Set<string>;
  watchedLessonIds: Set<string>;
  setTier: (t: Tier) => void;
  setCoachMode: (on: boolean) => void;
  updateMe: (patch: Partial<Profile>) => void;
  addPost: (p: Pick<Post, 'title' | 'body' | 'categoryId' | 'hasSwingVideo'>) => string;
  addAnswer: (postId: string, body: string, linkedLessonId?: string) => void;
  toggleVote: (id: string) => void;
  markWatched: (lessonId: string) => void;
  canWatch: (lesson: Lesson) => boolean;
  currentUserId: string;
};

const Ctx = createContext<Store | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [tier, setTier] = useState<Tier>('free');
  const [coachMode, setCoachMode] = useState(false);
  const [me, setMe] = useState<Profile>(sample.profiles.find((p) => p.id === sample.ME_ID)!);
  const [posts, setPosts] = useState<Post[]>(sample.posts);
  const [answers, setAnswers] = useState<Answer[]>(sample.answers);
  const [votedIds, setVotedIds] = useState<Set<string>>(new Set());
  const [watchedLessonIds, setWatched] = useState<Set<string>>(new Set(['drv-1']));

  // In coach mode, new answers are posted as Coach Rati (to demo the badge).
  const currentUserId = coachMode ? sample.COACH_ID : sample.ME_ID;

  const value = useMemo<Store>(
    () => ({
      me,
      tier,
      coachMode,
      posts,
      answers,
      votedIds,
      watchedLessonIds,
      currentUserId,
      setTier,
      setCoachMode,
      updateMe: (patch) => setMe((m) => ({ ...m, ...patch })),
      addPost: (p) => {
        const id = `p${Date.now()}`;
        setPosts((all) => [{ ...p, id, authorId: sample.ME_ID, createdAt: Date.now(), upvotes: 0 }, ...all]);
        return id;
      },
      addAnswer: (postId, body, linkedLessonId) =>
        setAnswers((all) => [
          ...all,
          { id: `a${Date.now()}`, postId, body, linkedLessonId, authorId: currentUserId, createdAt: Date.now(), upvotes: 0 },
        ]),
      toggleVote: (id) => {
        const on = !votedIds.has(id);
        setVotedIds((s) => {
          const n = new Set(s);
          if (on) n.add(id);
          else n.delete(id);
          return n;
        });
        const d = on ? 1 : -1;
        setPosts((all) => all.map((p) => (p.id === id ? { ...p, upvotes: p.upvotes + d } : p)));
        setAnswers((all) => all.map((a) => (a.id === id ? { ...a, upvotes: a.upvotes + d } : a)));
      },
      markWatched: (lessonId) => setWatched((s) => new Set(s).add(lessonId)),
      canWatch: (lesson) => lesson.free || tier === 'member',
    }),
    [me, tier, coachMode, posts, answers, votedIds, watchedLessonIds, currentUserId],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside AppStoreProvider');
  return s;
}

// Small lookup helpers used across screens.
export const getProfile = (id: string) => sample.profiles.find((p) => p.id === id);
export const getCourse = (id: string) => sample.courses.find((c) => c.id === id);
export const getLesson = (id: string) => sample.lessons.find((l) => l.id === id);
export const getCategory = (id: string) => sample.categories.find((c) => c.id === id);
export const isCoach = (id: string) => !!getProfile(id)?.isCoach;

export function timeAgo(ts: number) {
  const m = Math.round((Date.now() - ts) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}
