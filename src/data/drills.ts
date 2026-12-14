// SAMPLE drills so the Practice tab has something real to show.
// Rati: rewrite these in your own words (or tell Claude which drills you use)
// and they appear in the app. Later these live in Supabase.
import type { Drill } from './types';

export const drills: Drill[] = [
  // ---- At the range ----
  { id: 'r-headcover', place: 'range', title: 'Headcover gate', minutes: 15, target: '8 of 10 inside the gate', misses: ['Slice', 'Block right'],
    summary: 'A headcover just outside the ball trains an in-to-out path so you stop cutting across it.',
    steps: ['Place a headcover 2 inches outside and 4 inches behind the ball.', 'Make half swings without touching it.', 'Build to full swings once you miss it 5 in a row.', 'Finish with 10 drivers and count how many start right of target and draw back.'],
    lessonId: 'drv-3' },
  { id: 'r-tee-height', place: 'range', title: 'High tee, hit up', minutes: 12, target: '5 drives with strike above centre', misses: ['Short off the tee', 'Slice'],
    summary: 'Tee it high and feel the club hitting up on the ball for more carry and less spin.',
    steps: ['Tee the ball so half sits above the crown.', 'Ball off your lead heel, tilt your spine away from target.', 'Spray foot powder on the face to see strike.', 'Hit 10 drives and log where the mark is.'],
    lessonId: 'drv-2' },
  { id: 'r-speed-sets', place: 'range', title: 'Speed sets', minutes: 20, target: 'Beat your best ball speed once', misses: ['Short off the tee'],
    summary: 'Short sets of max-effort swings teach your body to move faster without losing balance.',
    steps: ['Warm up with 10 easy swings.', '3 sets of 5 max-effort drives, 60 seconds rest between sets.', 'Hold your finish for 3 seconds on every swing.', 'Write down your fastest swing.'],
    lessonId: 'drv-5' },
  { id: 'r-towel', place: 'range', title: 'Towel behind the ball', minutes: 15, target: '8 of 10 without touching the towel', misses: ['Fat shots', 'Thin shots'],
    summary: 'A towel 4 inches behind the ball tells you right away if your low point is too early.',
    steps: ['Lay a folded towel 4 inches behind the ball.', 'Hit 7 irons, ball first and then turf.', 'Move the towel to 3 inches once you get 8 of 10.'] },
  { id: 'r-face-control', place: 'range', title: 'Start-line ladder', minutes: 15, target: '6 of 10 start inside the alignment sticks', misses: ['Hook', 'Pull left'],
    summary: 'Two sticks 10 yards ahead give you a window to start the ball through so you can feel face control.',
    steps: ['Put two sticks 10 yards out, 3 yards apart, on your target line.', 'Hit 10 shots at three quarter speed.', 'Count how many start inside the window.', 'Hold the face a touch open through impact if you miss left.'] },
  { id: 'r-9-shot', place: 'range', title: 'Fairway finder', minutes: 10, target: 'Hit 7 of 10 imaginary fairways', misses: [],
    summary: 'Pick two flags as fairway edges and play every drive like it counts.',
    steps: ['Choose two targets about 30 yards apart.', 'Full routine on every ball.', 'Score a point for each ball that finishes between them.'] },

  // ---- At home ----
  { id: 'h-mirror-top', place: 'home', title: 'Mirror: top of swing', minutes: 5, target: '10 slow reps holding the top', misses: ['Slice', 'Hook'],
    summary: 'Check your lead wrist and club face at the top in a mirror, the root of most curve problems.',
    steps: ['Stand side-on to a mirror with any club.', 'Swing slowly to the top and pause for 3 seconds.', 'Lead wrist flat, face matching your lead arm.', 'Repeat 10 times.'],
    lessonId: 'drv-3' },
  { id: 'h-chair', place: 'home', title: 'Chair hip bump', minutes: 5, target: '15 reps keeping your hips on the chair', misses: ['Thin shots', 'Block right', 'Fat shots'],
    summary: 'Back of a chair against your hips keeps you from standing up through impact.',
    steps: ['Set up with your rear end just touching a chair back.', 'Make slow practice swings.', 'Keep your hips touching the chair through impact.', '15 reps.'] },
  { id: 'h-step', place: 'home', title: 'Step-through swings', minutes: 8, target: '3 sets of 5 in balance', misses: ['Short off the tee'],
    summary: 'Stepping toward the target as you swing teaches the ground force that creates speed.',
    steps: ['Start with your feet together.', 'Step your lead foot toward the target as you swing back.', 'Swing through hard and hold the finish.', '3 sets of 5.'],
    lessonId: 'drv-5' },
  { id: 'h-split-grip', place: 'home', title: 'Split-grip release', minutes: 5, target: '20 reps feeling the toe turn over', misses: ['Slice', 'Block right'],
    summary: 'Hands apart on the grip exaggerates the forearm rotation that squares the face.',
    steps: ['Hold the club with hands 6 inches apart.', 'Make waist-high swings.', 'Feel the toe point up on both sides.', '20 reps.'] },
  { id: 'h-towel-arm', place: 'home', title: 'Towel under the arm', minutes: 5, target: '20 swings without dropping it', misses: ['Pull left', 'Hook'],
    summary: 'Keeps your arms and body turning together so the club does not flip past your hands.',
    steps: ['Tuck a small towel under your lead arm.', 'Make half swings without letting it fall.', '20 swings.'] },
  { id: 'h-putt-gate', place: 'home', title: 'Putting gate', minutes: 10, target: '10 in a row through the gate', misses: [],
    summary: 'Two coins just wider than the putter head train a square, centred stroke on the carpet.',
    steps: ['Place two coins just wider than your putter head.', 'Hit 3 foot putts to a cup or a coaster.', 'Restart the count when you touch a coin.'] },
];

/** Drills for a place, with the ones that fit your typical miss first. */
export function drillsFor(place: Drill['place'], miss: string) {
  const list = drills.filter((d) => d.place === place);
  const fits = (d: Drill) => (d.misses.includes(miss) ? 0 : d.misses.length === 0 ? 1 : 2);
  return [...list].sort((a, b) => fits(a) - fits(b));
}

export const getDrill = (id: string) => drills.find((d) => d.id === id);
