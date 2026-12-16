// The app's "memory" while it runs.
// Preview mode (no Supabase settings): starts from sample data and keeps changes in memory.
// Live mode: real accounts, and your profile, watched lessons, drills and practice days are
// saved to Supabase so they match on phone and computer. The community still uses sample
// data until the next step; membership comes from RevenueCat later.
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { isLive, supabase } from '../lib/supabase';
import * as sample from '../data/sample';
import type { AppNotification, Answer, DrillReport, Lesson, Post, Profile, Questionnaire, Tier } from '../data/types';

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
  notifications: AppNotification[];
  unreadCount: number;
  unreadPostIds: Set<string>;
  markPostRead: (id: string) => void;
  openNotification: (n: AppNotification) => void;
  markAllRead: () => void;
  currentUserId: string;
  /** Signed-in email. Demo only: the real app checks this against the account backend. */
  signedInEmail: string | null;
  /** Preview mode only: any email signs you in. */
  signIn: (email: string) => void;
  /** Live mode: email a 6-digit code. Returns an error message, or null when sent. */
  sendCode: (email: string) => Promise<string | null>;
  /** Live mode: check the code. Returns an error message, or null when signed in. */
  verifyCode: (email: string, code: string) => Promise<string | null>;
  signOut: () => void;
  /** False until we know whether a saved sign-in exists (live mode). */
  authReady: boolean;
  /** Practice: finished drills, and the days you practised (YYYY-MM-DD). */
  completedDrillIds: Set<string>;
  practiceDays: Set<string>;
  completeDrill: (id: string) => void;
  /** Members' check-ins on drills: did it work, and any tips. */
  drillReports: DrillReport[];
  addDrillReport: (drillId: string, worked: boolean, body: string) => void;
  /** False until the signed-in member's profile has loaded (live mode), so the questionnaire doesn't flash. */
  profileReady: boolean;
  /** Save the welcome questionnaire, with the miss and handicap it asks for. */
  completeQuestionnaire: (q: Questionnaire, typicalMiss: string, handicap: number | null) => void;
  /** Show the questionnaire again, starting from the saved answers. */
  retakeQuestionnaire: () => void;
};

/** Local date as YYYY-MM-DD, used for the practice streak. */
export const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const daysAgo = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return dayKey(d); };

const Ctx = createContext<Store | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [tier, setTier] = useState<Tier>('free');
  const [signedInEmail, setSignedInEmail] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(!isLive);
  const [coachMode, setCoachMode] = useState(false);
  // Every member starts with the welcome questionnaire, in the preview too.
  const [me, setMe] = useState<Profile>({ ...sample.profiles.find((p) => p.id === sample.ME_ID)!, onboarded: false });
  const [profileReady, setProfileReady] = useState(!isLive);
  // Sample data for now, like the community; moves to Supabase with the community.
  const [drillReports, setDrillReports] = useState<DrillReport[]>(sample.drillReports);
  const [posts, setPosts] = useState<Post[]>(sample.posts);
  const [answers, setAnswers] = useState<Answer[]>(sample.answers);
  const [votedIds, setVotedIds] = useState<Set<string>>(new Set());
  const [watchedLessonIds, setWatched] = useState<Set<string>>(new Set(isLive ? [] : ['drv-1']));
  const [notifications, setNotifications] = useState<AppNotification[]>(sample.notifications);
  // Demo: a couple of practice days already logged so the streak isn't empty.
  const [completedDrillIds, setCompletedDrills] = useState<Set<string>>(new Set(isLive ? [] : ['h-mirror-top']));
  const [practiceDays, setPracticeDays] = useState<Set<string>>(new Set(isLive ? [] : [daysAgo(1), daysAgo(2), daysAgo(4)]));

  // Live mode: follow the saved sign-in, and sign-ins / sign-outs as they happen.
  useEffect(() => {
    if (!supabase) return;
    const apply = (email: string | null, id: string | null) => {
      setSignedInEmail(email);
      setUserId(id);
    };
    supabase.auth.getSession().then(({ data }) => {
      apply(data.session?.user.email ?? null, data.session?.user.id ?? null);
      setAuthReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) =>
      apply(session?.user.email ?? null, session?.user.id ?? null),
    );
    return () => data.subscription.unsubscribe();
  }, []);

  // Live mode: load your saved profile and progress whenever you sign in.
  useEffect(() => {
    if (!supabase || !userId) return;
    const db = supabase;
    let cancelled = false;
    setProfileReady(false);
    (async () => {
      const [profile, lessons, drills, days, quiz] = await Promise.all([
        db.from('profiles').select('name, handicap, typical_miss, avatar_color, onboarded_at').eq('id', userId).maybeSingle(),
        db.from('lesson_progress').select('lesson_id'),
        db.from('drill_completions').select('drill_id'),
        db.from('practice_days').select('day'),
        db.from('member_questionnaires').select('answers').maybeSingle(),
      ]);
      if (cancelled) return;
      if (profile.data) {
        const p = profile.data;
        setMe((m) => ({ ...m, name: p.name, handicap: p.handicap === null ? null : Number(p.handicap), typicalMiss: p.typical_miss, avatarColor: p.avatar_color,
          questionnaire: (quiz.data?.answers as Questionnaire | undefined) ?? undefined, onboarded: p.onboarded_at !== null }));
      }
      setWatched(new Set((lessons.data ?? []).map((r) => r.lesson_id as string)));
      setCompletedDrills(new Set((drills.data ?? []).map((r) => r.drill_id as string)));
      setPracticeDays(new Set((days.data ?? []).map((r) => r.day as string)));
      // If the profile couldn't load, don't block the app with the questionnaire.
      if (!profile.data) setMe((m) => ({ ...m, onboarded: true }));
      setProfileReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  /** Save in the background; the screen has already updated. */
  const save = (write: PromiseLike<{ error: { message: string } | null }>) =>
    write.then(({ error }) => {
      if (error) console.warn('Could not save:', error.message);
    });
  const [unreadPostIds, setUnreadPosts] = useState<Set<string>>(new Set(sample.unreadPostIds));

  const notify = (n: Omit<AppNotification, 'id' | 'createdAt' | 'read'>) =>
    setNotifications((all) => [{ ...n, id: `n${Date.now()}`, createdAt: Date.now(), read: false }, ...all]);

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
      signedInEmail,
      signIn: (email) => setSignedInEmail(email.trim()),
      sendCode: async (email) => {
        if (!supabase) return 'Sign-in is not connected yet.';
        try {
          const { error } = await supabase.auth.signInWithOtp({ email: email.trim() });
          return error ? error.message : null;
        } catch {
          return "Couldn't reach the server. Check your connection and try again.";
        }
      },
      verifyCode: async (email, code) => {
        if (!supabase) return 'Sign-in is not connected yet.';
        try {
          const { error } = await supabase.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: 'email' });
          return error ? 'That code did not work. Check it, or send a new one.' : null;
        } catch {
          return "Couldn't reach the server. Check your connection and try again.";
        }
      },
      signOut: () => {
        if (supabase) supabase.auth.signOut();
        else setSignedInEmail(null);
      },
      authReady,
      completedDrillIds,
      practiceDays,
      completeDrill: (id) => {
        const today = dayKey(new Date());
        setCompletedDrills((s) => new Set(s).add(id));
        setPracticeDays((s) => new Set(s).add(today));
        if (supabase && userId) {
          save(supabase.from('drill_completions').upsert({ drill_id: id }, { onConflict: 'user_id,drill_id', ignoreDuplicates: true }));
          save(supabase.from('practice_days').upsert({ day: today }, { onConflict: 'user_id,day', ignoreDuplicates: true }));
        }
      },
      profileReady,
      drillReports,
      addDrillReport: (drillId, worked, body) =>
        setDrillReports((all) => [{ id: `dr${Date.now()}`, drillId, worked, body, authorId: sample.ME_ID, createdAt: Date.now() }, ...all]),
      completeQuestionnaire: (q, typicalMiss, handicap) => {
        setMe((m) => ({ ...m, questionnaire: q, typicalMiss, handicap, onboarded: true }));
        if (supabase && userId) {
          save(supabase.from('member_questionnaires').upsert({ answers: q, updated_at: new Date().toISOString() }, { onConflict: 'user_id' }));
          save(supabase.from('profiles').update({ typical_miss: typicalMiss, handicap, onboarded_at: new Date().toISOString() }).eq('id', userId));
        }
      },
      retakeQuestionnaire: () => setMe((m) => ({ ...m, onboarded: false })),
      setTier,
      setCoachMode,
      updateMe: (patch) => {
        setMe((m) => ({ ...m, ...patch }));
        if (supabase && userId) {
          const row: Record<string, unknown> = {};
          if (patch.name !== undefined) row.name = patch.name;
          if (patch.handicap !== undefined) row.handicap = patch.handicap;
          if (patch.typicalMiss !== undefined) row.typical_miss = patch.typicalMiss;
          if (patch.avatarColor !== undefined) row.avatar_color = patch.avatarColor;
          if (Object.keys(row).length) save(supabase.from('profiles').update(row).eq('id', userId));
        }
      },
      addPost: (p) => {
        const id = `p${Date.now()}`;
        setPosts((all) => [{ ...p, id, authorId: sample.ME_ID, createdAt: Date.now(), upvotes: 0 }, ...all]);
        // DEMO: pretend the coach replies a few seconds later, so you can see the notification pop.
        // In the real app this comes from a push notification when Rati answers.
        setTimeout(() => {
          setAnswers((all) => [
            ...all,
            { id: `a${Date.now()}`, postId: id, authorId: sample.COACH_ID, createdAt: Date.now(), upvotes: 0, linkedLessonId: 'drv-1',
              body: 'Great question. Start with this lesson and send me a face-on swing video so I can take a closer look.' },
          ]);
          setUnreadPosts((s) => new Set(s).add(id));
          notify({ kind: 'answer', title: 'Coach Rati answered your question', body: p.title, href: `/post/${id}` });
        }, 5000);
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
      markWatched: (lessonId) => {
        setWatched((s) => new Set(s).add(lessonId));
        if (supabase && userId) {
          save(supabase.from('lesson_progress').upsert({ lesson_id: lessonId }, { onConflict: 'user_id,lesson_id', ignoreDuplicates: true }));
        }
      },
      canWatch: (lesson) => lesson.free || tier === 'member',
      notifications,
      unreadCount: notifications.filter((n) => !n.read).length,
      unreadPostIds,
      markPostRead: (id) =>
        setUnreadPosts((s) => {
          if (!s.has(id)) return s;
          const n = new Set(s);
          n.delete(id);
          return n;
        }),
      openNotification: (n) => setNotifications((all) => all.map((x) => (x.id === n.id ? { ...x, read: true } : x))),
      markAllRead: () => setNotifications((all) => all.map((x) => ({ ...x, read: true }))),
    }),
    [me, tier, coachMode, posts, answers, votedIds, watchedLessonIds, currentUserId, notifications, unreadPostIds, signedInEmail, completedDrillIds, practiceDays, userId, authReady, profileReady, drillReports],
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
