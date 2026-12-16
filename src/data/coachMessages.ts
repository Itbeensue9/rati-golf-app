// Notes from Coach Rati that the app sends automatically at the right moment.
// Rati: rewrite any of these in your own words. They show up as notifications,
// signed by you, so members get a personal touch without you sending each one.
// {name} becomes the member's first name, {course} the course they just finished.

export type CoachMoment =
  | 'welcome' // finished the welcome questionnaire
  | 'firstLesson' // watched their first lesson
  | 'firstDrill' // finished their first drill
  | 'streak3' // practised 3 days in a row
  | 'streak7' // practised 7 days in a row
  | 'courseDone' // watched every lesson in a course
  | 'firstQuestion' // asked their first question in the community
  | 'firstCheckIn'; // shared their first drill check-in

export const COACH_MESSAGES: Record<CoachMoment, { title: string; body: string; href: string }> = {
  welcome: {
    title: 'Welcome to the Society, {name}',
    body: "I've set up your starting plan from your answers. Watch the first lesson, then try your first drill this week. — Rati",
    href: '/',
  },
  firstLesson: {
    title: 'First lesson done',
    body: "That's the hardest one to start. Now take it to the range or the living room with a drill from your plan. — Rati",
    href: '/library?view=practice',
  },
  firstDrill: {
    title: 'First drill in the books',
    body: 'Nice work, {name}. Tell the others how it went with a quick check-in on the drill page. It helps everyone. — Rati',
    href: '/library?view=practice',
  },
  streak3: {
    title: '3 days in a row',
    body: "This is where swings actually change. Keep the streak going tomorrow, even if it's just 5 minutes at home. — Rati",
    href: '/profile',
  },
  streak7: {
    title: 'A full week of practice',
    body: "Seven days straight, {name}. Most golfers never do that. Film a swing this week and compare it to day one. — Rati",
    href: '/profile',
  },
  courseDone: {
    title: 'You finished {course}',
    body: "Proud of you. Keep doing the drills for two more weeks so it sticks, then pick your next course. — Rati",
    href: '/library',
  },
  firstQuestion: {
    title: 'Question posted',
    body: 'Members and I will jump in. While you wait, search the library: there may already be a lesson on it. — Rati',
    href: '/community',
  },
  firstCheckIn: {
    title: 'Thanks for sharing',
    body: 'Check-ins like yours are what make the Society work. Someone with the same miss will read it today. — Rati',
    href: '/library?view=practice',
  },
};

/** Rati's evening reminder, sent by the phone at 6 PM on a day without practice. */
export const STREAK_REMINDER = {
  title: "Five minutes counts",
  body: "No practice yet today. One quick drill at home keeps your streak alive. — Rati",
};

/** A member's first name for a friendly greeting, or "there" if we don't know it yet. */
export function firstName(name: string) {
  const first = name.trim().split(' ')[0];
  return !first || first === 'You' || first === 'New' ? 'there' : first;
}

/** Fill in {name} and {course}. */
export function fillMessage(text: string, vars: { name?: string; course?: string }) {
  return text.replace('{name}', vars.name ?? 'there').replace('{course}', vars.course ?? 'the course');
}
