// The welcome questionnaire: what we ask a new member, and the starting plan it leads to.
import type { Questionnaire } from './types';

export const MISSES = ['Slice', 'Hook', 'Fat shots', 'Thin shots', 'Block right', 'Pull left', 'Short off the tee'];

export const OPTIONS = {
  experience: ['Just starting', '1 to 3 years', '3 to 10 years', '10+ years'],
  usualScore: ['Under 80', '80 to 89', '90 to 99', '100 to 109', '110+', "I don't keep score yet"],
  driverCarry: ['Under 180 yards', '180 to 220', '220 to 250', '250 to 280', '280+', 'Not sure'],
  goal: ['Hit it farther', 'Hit it straighter', 'Better contact', 'Sharper short game', 'Lower scores', 'Learn the basics'],
  practiceOften: ['Once a week or less', '2 to 3 times a week', '4+ times a week'],
  practicePlace: ['Range', 'Home', 'Both'] as Questionnaire['practicePlace'][],
};

/** The course a member should start with, from their answers. */
export function startingCourseId(q: Questionnaire, miss: string): string {
  if (q.experience === 'Just starting' || q.goal === 'Learn the basics') return 'start-here';
  if (q.goal === 'Hit it farther' || miss === 'Short off the tee') return 'bomb-your-driver';
  if (q.goal === 'Sharper short game') return 'wedges';
  if (miss === 'Slice' || miss === 'Block right') return 'slice-fix';
  if (miss === 'Hook' || miss === 'Pull left') return 'hook-fix';
  if (miss === 'Fat shots' || miss === 'Thin shots' || q.goal === 'Better contact') return 'pure-contact';
  return 'bomb-your-driver';
}
