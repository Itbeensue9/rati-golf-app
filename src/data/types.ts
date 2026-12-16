// These shapes mirror the database tables we will create in Supabase later,
// so swapping the sample data for real data is a small change.

export type Tier = 'free' | 'member';

export type Category = {
  id: string;
  name: string;
  icon: string; // an Ionicons name
  blurb: string;
};

export type Lesson = {
  id: string;
  courseId: string;
  title: string;
  minutes: number;
  free: boolean; // free lessons are watchable without a membership
  summary: string;
  keyPoints: string[];
  isNew?: boolean; // recently uploaded, shows a red "New" tag
  // Later: muxPlaybackId: string
};

export type Course = {
  id: string;
  categoryId: string;
  title: string;
  subtitle: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'All levels';
  flagship?: boolean;
  lessonIds: string[];
};

export type Profile = {
  id: string;
  name: string;
  handicap: number | null;
  typicalMiss: string;
  isCoach?: boolean;
  avatarColor: string;
  /** True once the member has finished the welcome questionnaire. */
  onboarded?: boolean;
  questionnaire?: Questionnaire;
};

/** Answers from the welcome questionnaire every new member fills in. */
export type Questionnaire = {
  experience: string;
  usualScore: string;
  driverCarry: string;
  goal: string;
  practiceOften: string;
  practicePlace: 'Range' | 'Home' | 'Both';
  notes: string;
};

export type Answer = {
  id: string;
  postId: string;
  authorId: string;
  body: string;
  createdAt: number;
  upvotes: number;
  linkedLessonId?: string;
};

export type Post = {
  id: string;
  authorId: string;
  categoryId: string;
  title: string;
  body: string;
  hasSwingVideo: boolean;
  createdAt: number;
  upvotes: number;
};

/** A member's note on how a drill went, shown on the drill page for everyone. */
export type DrillReport = {
  id: string;
  drillId: string;
  authorId: string;
  worked: boolean;
  body: string;
  createdAt: number;
};

export type NotificationKind = 'answer' | 'lesson' | 'video' | 'upvote' | 'coach';

export type AppNotification = {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  createdAt: number;
  read: boolean;
  href: string; // screen to open when tapped
};

/** A practice drill in Train › Practice. `place` decides the range or home list. */
export type Drill = {
  id: string;
  title: string;
  place: 'range' | 'home';
  minutes: number;
  target: string; // what "done" looks like, shown as a short goal on the card
  misses: string[]; // which typical misses it helps; empty = good for everyone
  summary: string;
  steps: string[];
  lessonId?: string; // a course lesson that explains the why
};
