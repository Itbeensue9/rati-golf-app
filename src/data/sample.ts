// SAMPLE DATA for the prototype. Everything here gets replaced by real
// courses (from your video uploads) and real posts (from members).
import type { Answer, AppNotification, Category, Course, Lesson, Post, Profile, DrillReport } from './types';

export const categories: Category[] = [
  { id: 'driver', name: 'Bomb Your Driver', icon: 'rocket-outline', blurb: 'Speed, launch and hitting up on it' },
  { id: 'start', name: 'Start Here', icon: 'flag-outline', blurb: 'The fundamentals, in the right order' },
  { id: 'slice', name: 'Fix Your Slice', icon: 'return-down-forward-outline', blurb: 'Face, path and grip fixes that stick' },
  { id: 'hook', name: 'Fix Your Hook', icon: 'return-down-back-outline', blurb: 'Tame the left miss' },
  { id: 'contact', name: 'Contact & Low Point', icon: 'locate-outline', blurb: 'Ball first, then turf' },
  { id: 'posture', name: 'Posture & Early Extension', icon: 'body-outline', blurb: 'Keep your space through impact' },
  { id: 'pivot', name: 'Turn & Pivot', icon: 'sync-outline', blurb: 'Rotate, don\'t sway' },
  { id: 'wedges', name: 'Wedges & Short Game', icon: 'golf-outline', blurb: 'Get up and down more' },
  { id: 'putting', name: 'Putting', icon: 'radio-button-on-outline', blurb: 'Start line and speed' },
  { id: 'practice', name: 'Practice Plans', icon: 'clipboard-outline', blurb: 'What to do at the range' },
  { id: 'pros', name: 'Swing Like the Pros', icon: 'trophy-outline', blurb: 'Breakdowns of tour swings' },
];

const flagshipLessons: Omit<Lesson, 'courseId'>[] = [
  {
    id: 'drv-1',
    title: 'Why driver is a different swing',
    minutes: 6,
    free: true,
    summary: 'Irons hit down, driver hits up. Here is what changes in your setup and your swing because of that.',
    keyPoints: ['Ball off the lead heel', 'Spine tilt away from target', 'Low point behind the ball'],
  },
  {
    id: 'drv-2',
    title: 'The setup for launch',
    minutes: 8,
    free: true,
    summary: 'Tee height, ball position, width of stance and tilt. Get these right and half the work is done.',
    keyPoints: ['Half the ball above the crown', 'Wider than shoulder width', 'Trail shoulder lower'],
  },
  {
    id: 'drv-3',
    title: 'Hitting up on it (attack angle)',
    minutes: 11,
    free: false,
    summary: 'Drills to get a positive attack angle so you launch it high with less spin.',
    keyPoints: ['Headcover drill', 'Stay behind the ball', 'Feel the clubhead pass your hands late'],
  },
  {
    id: 'drv-4',
    title: 'Ground force: use your legs',
    minutes: 12,
    free: false,
    summary: 'How long hitters push off the ground for speed, and how to feel it without losing balance.',
    keyPoints: ['Shift then squat', 'Lead leg posts up', 'Jump through impact'],
  },
  {
    id: 'drv-5',
    title: 'Speed training plan',
    minutes: 9,
    free: false,
    isNew: true,
    summary: 'A 3 day a week overspeed routine to add real clubhead speed in 6 weeks.',
    keyPoints: ['Light, normal, heavy swings', 'Max effort, few reps', 'Track your numbers'],
  },
  {
    id: 'drv-6',
    title: 'Hit the center of the face',
    minutes: 7,
    free: false,
    isNew: true,
    summary: 'Speed is wasted if you miss the sweet spot. Use foot spray and these strike drills.',
    keyPoints: ['Foot powder spray', 'Gate drill with tees', 'Toe vs heel patterns'],
  },
  {
    id: 'drv-7',
    title: 'Fairway finder: when you need it straight',
    minutes: 8,
    free: false,
    summary: 'A controlled three quarter driver for tight holes that still goes far.',
    keyPoints: ['Grip down an inch', 'Hold the finish', 'Commit to one shape'],
  },
];

export const courses: Course[] = [
  {
    id: 'bomb-your-driver',
    categoryId: 'driver',
    title: 'Bomb Your Driver',
    subtitle: 'How I hit it 300+ and how you can add 20 yards',
    level: 'All levels',
    flagship: true,
    lessonIds: flagshipLessons.map((l) => l.id),
  },
  { id: 'driver-speed', categoryId: 'driver', title: '6 Week Speed Program', subtitle: 'Overspeed training made simple', level: 'Intermediate', lessonIds: [] },
  { id: 'start-here', categoryId: 'start', title: 'Golf Swing Foundations', subtitle: 'Grip, setup and the basic motion', level: 'Beginner', lessonIds: [] },
  { id: 'slice-fix', categoryId: 'slice', title: 'Slice Fix in 7 Days', subtitle: 'Square the face, fix the path', level: 'Beginner', lessonIds: [] },
  { id: 'hook-fix', categoryId: 'hook', title: 'Stop the Hook', subtitle: 'Control the face through impact', level: 'Intermediate', lessonIds: [] },
  { id: 'pure-contact', categoryId: 'contact', title: 'Pure Contact', subtitle: 'Control your low point', level: 'All levels', lessonIds: [] },
  { id: 'early-ext', categoryId: 'posture', title: 'Kill Early Extension', subtitle: 'Hold your posture through the ball', level: 'Intermediate', lessonIds: [] },
  { id: 'pivot', categoryId: 'pivot', title: 'Power Pivot', subtitle: 'Turn like a tour player', level: 'Intermediate', lessonIds: [] },
  { id: 'wedges', categoryId: 'wedges', title: 'Wedge Distance Control', subtitle: 'Clock system for 30 to 100 yards', level: 'All levels', lessonIds: [] },
  { id: 'putting', categoryId: 'putting', title: 'Putting Made Simple', subtitle: 'Start line and speed drills', level: 'All levels', lessonIds: [] },
  { id: 'practice', categoryId: 'practice', title: 'Range Sessions That Work', subtitle: 'Plans you can follow on your phone', level: 'All levels', lessonIds: [] },
  { id: 'pros', categoryId: 'pros', title: 'Long Drive Swings Broken Down', subtitle: 'What the longest hitters share', level: 'Advanced', lessonIds: [] },
];

// Fill non-flagship courses with placeholder lessons so every screen has content.
const placeholderLessons: Lesson[] = [];
for (const c of courses) {
  if (c.lessonIds.length) continue;
  for (let i = 1; i <= 5; i++) {
    const id = `${c.id}-${i}`;
    c.lessonIds.push(id);
    placeholderLessons.push({
      id,
      courseId: c.id,
      title: `${c.title}: Lesson ${i}`,
      minutes: 5 + i,
      free: i === 1,
      summary: 'Placeholder lesson. Your real video and notes go here.',
      keyPoints: ['Key point one', 'Key point two', 'Key point three'],
    });
  }
}

export const lessons: Lesson[] = [
  ...flagshipLessons.map((l) => ({ ...l, courseId: 'bomb-your-driver' })),
  ...placeholderLessons,
];

export const COACH_ID = 'rati';
export const ME_ID = 'me';

export const profiles: Profile[] = [
  { id: COACH_ID, name: 'Coach Rati', handicap: 0, typicalMiss: 'None today', isCoach: true, avatarColor: '#C8F25A' },
  { id: ME_ID, name: 'You', handicap: 14, typicalMiss: 'Slice', avatarColor: '#4FC3F7' },
  { id: 'u1', name: 'Mike T.', handicap: 18, typicalMiss: 'Slice', avatarColor: '#FFB74D' },
  { id: 'u2', name: 'Jenna P.', handicap: 9, typicalMiss: 'Hook', avatarColor: '#BA68C8' },
  { id: 'u3', name: 'Carlos R.', handicap: 22, typicalMiss: 'Fat shots', avatarColor: '#E57373' },
  { id: 'u4', name: 'Dave K.', handicap: 6, typicalMiss: 'Block right', avatarColor: '#81C784' },
];

const h = 3600 * 1000;
const now = Date.now();

export const posts: Post[] = [
  {
    id: 'p1',
    authorId: 'u1',
    categoryId: 'driver',
    title: 'Driver goes high and right, irons are fine. Why?',
    body: 'My irons are pretty straight but driver is a big slice that balloons. Ball is off my lead heel. Swing video attached.',
    hasSwingVideo: true,
    createdAt: now - 5 * h,
    upvotes: 24,
  },
  {
    id: 'p2',
    authorId: 'u3',
    categoryId: 'contact',
    title: 'Hitting it fat with every iron',
    body: 'I take a huge divot before the ball. Feels like I am falling back at impact.',
    hasSwingVideo: true,
    createdAt: now - 26 * h,
    upvotes: 11,
  },
  {
    id: 'p3',
    authorId: 'u2',
    categoryId: 'hook',
    title: 'Hook gets worse when I try to swing harder',
    body: 'Anything over 80% effort and it turns over hard left. Is this my hands?',
    hasSwingVideo: false,
    createdAt: now - 2 * h,
    upvotes: 6,
  },
  {
    id: 'p4',
    authorId: 'u4',
    categoryId: 'driver',
    title: 'Best tee height for max carry?',
    body: 'I have seen people say half the ball above the crown. Does it change with a higher swing speed?',
    hasSwingVideo: false,
    createdAt: now - 50 * h,
    upvotes: 31,
  },
  {
    id: 'p5',
    authorId: 'u1',
    categoryId: 'practice',
    title: 'How many balls should I hit per range session?',
    body: 'I usually go through a large bucket in 30 minutes. Is that too fast?',
    hasSwingVideo: false,
    createdAt: now - 0.5 * h,
    upvotes: 2,
  },
];

export const answers: Answer[] = [
  {
    id: 'a1',
    postId: 'p1',
    authorId: COACH_ID,
    body: 'Classic driver slice: you are hitting down on it like an iron, which sends the path left and adds spin. Tilt your spine away from the target at address and feel like you swing out to right field. Watch the attack angle lesson, it fixes exactly this.',
    createdAt: now - 3 * h,
    upvotes: 18,
    linkedLessonId: 'drv-3',
  },
  {
    id: 'a2',
    postId: 'p1',
    authorId: 'u4',
    body: 'I had the same thing. Moving the ball forward and teeing it higher helped me a lot.',
    createdAt: now - 4 * h,
    upvotes: 5,
  },
  {
    id: 'a3',
    postId: 'p4',
    authorId: COACH_ID,
    body: 'Half the ball above the crown is a great start. Faster swingers can go slightly higher if they hit up on it. Check the setup lesson for the full breakdown.',
    createdAt: now - 40 * h,
    upvotes: 22,
    linkedLessonId: 'drv-2',
  },
  {
    id: 'a4',
    postId: 'p2',
    authorId: 'u2',
    body: 'Try putting more weight on your lead foot at address. Helped me stop falling back.',
    createdAt: now - 20 * h,
    upvotes: 3,
  },
];

// Posts the viewer hasn't opened yet (red dot in the community list).
// SAMPLE drill check-ins so the drill pages show how the community uses them.
const hoursAgo = (h: number) => Date.now() - h * 3600000;
export const drillReports: DrillReport[] = [
  { id: 'dr1', drillId: 'r-headcover', authorId: 'u1', worked: true, body: 'Hit the headcover twice, then it clicked. Ball started right and drew back for the first time in ages.', createdAt: hoursAgo(5) },
  { id: 'dr2', drillId: 'r-headcover', authorId: 'u4', worked: false, body: 'Still blocking it right. Going to watch the lesson again and try half swings longer.', createdAt: hoursAgo(30) },
  { id: 'dr3', drillId: 'r-headcover', authorId: 'u3', worked: true, body: 'Tip: use an empty water bottle if you don\'t want to scuff your headcover.', createdAt: hoursAgo(52) },
  { id: 'dr4', drillId: 'r-tee-height', authorId: 'u2', worked: true, body: 'Foot powder showed I was hitting low on the face. Teed it higher and gained carry straight away.', createdAt: hoursAgo(20) },
  { id: 'dr5', drillId: 'r-towel', authorId: 'u3', worked: true, body: 'Hit the towel 6 times in the first 10. By the end of the bucket only once.', createdAt: hoursAgo(9) },
];

export const unreadPostIds = ['p3', 'p5'];

export const notifications: AppNotification[] = [
  { id: 'n1', kind: 'answer', title: 'Coach Rati answered', body: 'Driver goes high and right, irons are fine. Why?', createdAt: now - 3 * h, read: false, href: '/post/p1' },
  { id: 'n2', kind: 'lesson', title: 'New lesson uploaded', body: 'Bomb Your Driver: Speed training plan', createdAt: now - 6 * h, read: false, href: '/lesson/drv-5' },
  { id: 'n3', kind: 'video', title: 'Jenna P. asked a question', body: 'Hook gets worse when I try to swing harder', createdAt: now - 2 * h, read: false, href: '/post/p3' },
  { id: 'n4', kind: 'upvote', title: '12 people upvoted your answer', body: 'Best tee height for max carry?', createdAt: now - 30 * h, read: true, href: '/post/p4' },
];
