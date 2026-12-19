// The app's "memory" while it runs.
// Preview mode (no Supabase settings): starts from sample data and keeps changes in memory.
// Live mode: real accounts, and your profile, watched lessons, drills and practice days are
// saved to Supabase so they match on phone and computer, and the community (questions,
// answers, upvotes and drill check-ins) is shared between members. Membership comes from
// Stripe on the website (memberships table); App Store / Google Play billing comes later.
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AppState, Platform } from 'react-native';
import { isLive, supabase } from '../lib/supabase';
import * as Crypto from 'expo-crypto';
import { COACH_MESSAGES, STREAK_REMINDER, fillMessage, firstName, type CoachMoment } from '../data/coachMessages';
import { getPushToken, scheduleStreakReminder } from '../lib/push';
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
  /** Permanently delete the signed-in account and everything saved with it. Returns an error message, or null when done. */
  deleteAccount: () => Promise<string | null>;
  /** Flag a post, answer or check-in for the coach to review. */
  reportContent: (targetType: 'post' | 'answer' | 'drill_report', targetId: string) => void;
  /** Hide everything from this member, now and later. */
  blockMember: (memberId: string) => void;
  blockedIds: Set<string>;
};

/** Local date as YYYY-MM-DD, used for the practice streak. */
/** How many days in a row, ending today, are in the set. */
function daysInARow(days: Set<string>) {
  let n = 0;
  const d = new Date();
  while (days.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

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
  // Members' drill check-ins (shared in live mode).
  const [drillReports, setDrillReports] = useState<DrillReport[]>(isLive ? [] : sample.drillReports);
  const [posts, setPosts] = useState<Post[]>(isLive ? [] : sample.posts);
  const [answers, setAnswers] = useState<Answer[]>(isLive ? [] : sample.answers);
  const [votedIds, setVotedIds] = useState<Set<string>>(new Set());
  const [watchedLessonIds, setWatched] = useState<Set<string>>(new Set(isLive ? [] : ['drv-1']));
  const [notifications, setNotifications] = useState<AppNotification[]>(isLive ? [] : sample.notifications);
  // Demo: a couple of practice days already logged so the streak isn't empty.
  const [completedDrillIds, setCompletedDrills] = useState<Set<string>>(new Set(isLive ? [] : ['h-mirror-top']));
  const [practiceDays, setPracticeDays] = useState<Set<string>>(new Set(isLive ? [] : [daysAgo(1), daysAgo(2), daysAgo(4)]));
  // Members you blocked: their posts, answers and check-ins are hidden from you.
  const [blockedIds, setBlockedIds] = useState<Set<string>>(new Set());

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
      await loadCommunity(db, userId);
      if (cancelled) return;
      // If the profile couldn't load, don't block the app with the questionnaire.
      if (!profile.data) setMe((m) => ({ ...m, onboarded: true }));
      setProfileReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  // Live mode: membership. Re-checks a few times right after Stripe checkout,
  // because Stripe tells our server a moment after the member comes back.
  useEffect(() => {
    if (!supabase) return;
    if (!userId) {
      setTier('free');
      return;
    }
    const db = supabase;
    let cancelled = false;
    const justJoined = typeof window !== 'undefined' && window.location?.search?.includes('joined=1');
    const check = async (triesLeft: number) => {
      const { data } = await db.from('memberships').select('status').eq('user_id', userId).maybeSingle();
      if (cancelled) return;
      const active = !!data && ['active', 'trialing', 'past_due'].includes(data.status);
      setTier(active ? 'member' : 'free');
      if (!active && triesLeft > 0) setTimeout(() => check(triesLeft - 1), 2000);
    };
    check(justJoined ? 10 : 0);
    // On phones, checkout and the billing page open in the browser: re-check when the app comes back.
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active' && Platform.OS !== 'web') check(5);
    });
    return () => {
      cancelled = true;
      sub.remove();
    };
  }, [userId]);

  /** Live mode: load the shared community: member names, questions, answers, upvotes and drill check-ins. */
  const loadCommunity = async (db: NonNullable<typeof supabase>, me: string) => {
    const [people, postRows, answerRows, voteRows, reportRows, blockRows] = await Promise.all([
      db.from('profiles').select('id, name, handicap, typical_miss, avatar_color, is_coach'),
      db.from('posts').select('id, author_id, category_id, title, body, has_swing_video, created_at').order('created_at', { ascending: false }).limit(500),
      db.from('answers').select('id, post_id, author_id, body, linked_lesson_id, created_at'),
      db.from('votes').select('user_id, target_id'),
      db.from('drill_reports').select('id, drill_id, user_id, worked, body, created_at').order('created_at', { ascending: false }).limit(500),
      db.from('blocked_members').select('blocked_id'),
    ]);
    setBlockedIds(new Set((blockRows.data ?? []).map((r) => r.blocked_id as string)));
    liveProfiles.clear();
    for (const r of people.data ?? []) {
      liveProfiles.set(r.id, { id: r.id, name: r.name, handicap: r.handicap === null ? null : Number(r.handicap), typicalMiss: r.typical_miss, avatarColor: r.avatar_color, isCoach: r.is_coach });
    }
    const counts = new Map<string, number>();
    const mine = new Set<string>();
    for (const v of voteRows.data ?? []) {
      counts.set(v.target_id, (counts.get(v.target_id) ?? 0) + 1);
      if (v.user_id === me) mine.add(v.target_id);
    }
    setPosts((postRows.data ?? []).map((r) => ({ id: r.id, authorId: r.author_id, categoryId: r.category_id, title: r.title, body: r.body, hasSwingVideo: r.has_swing_video, createdAt: Date.parse(r.created_at), upvotes: counts.get(r.id) ?? 0 })));
    setAnswers((answerRows.data ?? []).map((r) => ({ id: r.id, postId: r.post_id, authorId: r.author_id, body: r.body, linkedLessonId: r.linked_lesson_id ?? undefined, createdAt: Date.parse(r.created_at), upvotes: counts.get(r.id) ?? 0 })));
    setVotedIds(mine);
    setDrillReports((reportRows.data ?? []).map((r) => ({ id: r.id, drillId: r.drill_id, authorId: r.user_id, worked: r.worked, body: r.body, createdAt: Date.parse(r.created_at) })));
  };

  /** A note from Coach Rati, sent automatically at a moment that matters (see data/coachMessages.ts). */
  const coachNote = (moment: CoachMoment, course?: string) => {
    const m = COACH_MESSAGES[moment];
    const vars = { name: firstName(me.name), course };
    notify({ kind: 'coach', title: fillMessage(m.title, vars), body: fillMessage(m.body, vars), href: m.href });
  };

  // Live mode, once a member is set up: allow notifications and save this phone's push token,
  // so answers to their questions reach them even when the app is closed.
  useEffect(() => {
    if (!supabase || !userId || !profileReady || !me.onboarded) return;
    const db = supabase;
    getPushToken().then((token) => {
      if (!token) return;
      db.from('push_tokens')
        .upsert({ token, user_id: userId, platform: Platform.OS, updated_at: new Date().toISOString() }, { onConflict: 'token' })
        .then(({ error }) => error && console.warn('Could not save push token:', error.message));
    });
  }, [userId, profileReady, me.onboarded]);

  // Keep Rati's 6 PM practice reminder pointed at the next day without practice.
  useEffect(() => {
    if (!me.onboarded) return;
    scheduleStreakReminder(practiceDays.has(dayKey(new Date())), STREAK_REMINDER.title, STREAK_REMINDER.body);
  }, [practiceDays, me.onboarded]);

  /** Save in the background; the screen has already updated. */
  const save = (write: PromiseLike<{ error: { message: string } | null }>) =>
    write.then(({ error }) => {
      if (error) console.warn('Could not save:', error.message);
    });
  const [unreadPostIds, setUnreadPosts] = useState<Set<string>>(new Set(isLive ? [] : sample.unreadPostIds));

  const notify = (n: Omit<AppNotification, 'id' | 'createdAt' | 'read'>) =>
    setNotifications((all) => [{ ...n, id: `n${Date.now()}`, createdAt: Date.now(), read: false }, ...all]);

  // In coach mode, new answers are posted as Coach Rati (to demo the badge).
  // Live mode: you are always yourself (Rati's account is marked as coach in Supabase).
  const currentUserId = userId ?? (coachMode ? sample.COACH_ID : sample.ME_ID);

  const visiblePosts = useMemo(() => (blockedIds.size ? posts.filter((p) => !blockedIds.has(p.authorId)) : posts), [posts, blockedIds]);
  const visibleAnswers = useMemo(() => (blockedIds.size ? answers.filter((a) => !blockedIds.has(a.authorId)) : answers), [answers, blockedIds]);
  const visibleReports = useMemo(() => (blockedIds.size ? drillReports.filter((r) => !blockedIds.has(r.authorId)) : drillReports), [drillReports, blockedIds]);

  const value = useMemo<Store>(
    () => ({
      me,
      tier,
      coachMode,
      posts: visiblePosts,
      answers: visibleAnswers,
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
      deleteAccount: async () => {
        if (!supabase) {
          setSignedInEmail(null);
          return null;
        }
        try {
          const { error } = await supabase.rpc('delete_my_account');
          if (error) return 'Your account could not be deleted. Please try again, or email us and we will do it for you.';
          await supabase.auth.signOut();
          return null;
        } catch {
          return "Couldn't reach the server. Check your connection and try again.";
        }
      },
      reportContent: (targetType, targetId) => {
        if (supabase && userId) save(supabase.from('content_reports').insert({ target_type: targetType, target_id: targetId }));
      },
      blockedIds,
      blockMember: (memberId) => {
        if (memberId === currentUserId) return;
        setBlockedIds((s) => new Set(s).add(memberId));
        if (supabase && userId) save(supabase.from('blocked_members').upsert({ blocked_id: memberId }, { onConflict: 'user_id,blocked_id', ignoreDuplicates: true }));
      },
      authReady,
      completedDrillIds,
      practiceDays,
      completeDrill: (id) => {
        const today = dayKey(new Date());
        if (completedDrillIds.size === 0) coachNote('firstDrill');
        if (!practiceDays.has(today)) {
          const run = daysInARow(new Set(practiceDays).add(today));
          if (run === 3) coachNote('streak3');
          if (run === 7) coachNote('streak7');
        }
        setCompletedDrills((s) => new Set(s).add(id));
        setPracticeDays((s) => new Set(s).add(today));
        if (supabase && userId) {
          save(supabase.from('drill_completions').upsert({ drill_id: id }, { onConflict: 'user_id,drill_id', ignoreDuplicates: true }));
          save(supabase.from('practice_days').upsert({ day: today }, { onConflict: 'user_id,day', ignoreDuplicates: true }));
        }
      },
      profileReady,
      drillReports: visibleReports,
      addDrillReport: (drillId, worked, body) => {
        if (!drillReports.some((r) => r.authorId === currentUserId)) coachNote('firstCheckIn');
        const id = Crypto.randomUUID();
        setDrillReports((all) => [{ id, drillId, worked, body, authorId: currentUserId, createdAt: Date.now() }, ...all]);
        if (supabase && userId) save(supabase.from('drill_reports').insert({ id, drill_id: drillId, worked, body }));
      },
      completeQuestionnaire: (q, typicalMiss, handicap) => {
        if (!me.onboarded && !me.questionnaire) coachNote('welcome');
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
        const id = Crypto.randomUUID();
        if (!posts.some((x) => x.authorId === currentUserId)) coachNote('firstQuestion');
        setPosts((all) => [{ ...p, id, authorId: currentUserId, createdAt: Date.now(), upvotes: 0 }, ...all]);
        if (supabase && userId) {
          save(supabase.from('posts').insert({ id, category_id: p.categoryId, title: p.title, body: p.body, has_swing_video: p.hasSwingVideo }));
          return id;
        }
        // PREVIEW ONLY: pretend the coach replies a few seconds later, so you can see the notification pop.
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
      addAnswer: (postId, body, linkedLessonId) => {
        const id = Crypto.randomUUID();
        setAnswers((all) => [...all, { id, postId, body, linkedLessonId, authorId: currentUserId, createdAt: Date.now(), upvotes: 0 }]);
        if (supabase && userId) save(supabase.from('answers').insert({ id, post_id: postId, body, linked_lesson_id: linkedLessonId ?? null }));
      },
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
        if (supabase && userId) {
          save(on ? supabase.from('votes').insert({ target_id: id }) : supabase.from('votes').delete().eq('user_id', userId).eq('target_id', id));
        }
      },
      markWatched: (lessonId) => {
        if (watchedLessonIds.has(lessonId)) return;
        if (watchedLessonIds.size === 0) coachNote('firstLesson');
        const after = new Set(watchedLessonIds).add(lessonId);
        const finished = sample.courses.find((c) => c.lessonIds.includes(lessonId) && c.lessonIds.every((l) => after.has(l)));
        if (finished) coachNote('courseDone', finished.title);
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
    [me, tier, coachMode, posts, answers, votedIds, watchedLessonIds, currentUserId, notifications, unreadPostIds, signedInEmail, completedDrillIds, practiceDays, userId, authReady, profileReady, drillReports, visiblePosts, visibleAnswers, visibleReports, blockedIds],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside AppStoreProvider');
  return s;
}

// Small lookup helpers used across screens.
/** Live mode: every member's public profile, filled when the community loads. */
const liveProfiles = new Map<string, Profile>();
export const getProfile = (id: string) => liveProfiles.get(id) ?? sample.profiles.find((p) => p.id === id);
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
