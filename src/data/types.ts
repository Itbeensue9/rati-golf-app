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
  color: string;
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

export type NotificationKind = 'answer' | 'lesson' | 'video' | 'upvote';

export type AppNotification = {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  createdAt: number;
  read: boolean;
  href: string; // screen to open when tapped
};
