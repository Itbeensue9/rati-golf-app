import type { ImageSourcePropType } from 'react-native';

// Change the app's name here and it updates on every screen.
// (Also update "name" in app.json for the home-screen label.)
export const APP_NAME = 'Stripey Society';
export const GREETING = 'Welcome back to the Society'; // line above the app name on Home
export const COACH_NAME = 'Coach Rati';

// Rati's photo, shown on Home, course pages, lesson videos and coach answers.
// Set either to null to show a gold monogram / plain artwork instead.
export const COACH_PHOTO: ImageSourcePropType | null = require('../assets/coach.jpg'); // square, for round portraits
export const COACH_PHOTO_WIDE: ImageSourcePropType | null = require('../assets/coach-wide.jpg'); // 16:9, behind videos and the Home card

// Rati's welcome note, shown with his photo when a new member finishes the questionnaire.
// {name} becomes the member's first name. Rewrite it in your own words.
export const WELCOME_NOTE =
  "Hey {name}, welcome to the Society. I built this so you always know what to work on next. " +
  "Start with the plan below, do the drills, and tell the group how they go. I read the community every week. See you out there.";

// 1-on-1 coaching happens on Skillest, not in this app. These links come from Rati's Skillest account.
export const SKILLEST_BOOKING_URL = 'https://skillest.com/@ratigolf/bookings';
export const SKILLEST_INTRO_CALL_URL = 'https://skillest.com/@ratigolf/bookings/con-L4unAbWLvGj7eSoxb';

// Public pages Apple and Google ask for. They live on the website (site/coming-soon/).
export const PRIVACY_URL = 'https://stripeysociety.com/privacy';
export const TERMS_URL = 'https://stripeysociety.com/terms';
export const SUPPORT_URL = 'https://stripeysociety.com/support';
export const SUPPORT_EMAIL = 'rati@stripeysociety.com';

// Apple's reviewer can't receive emailed sign-in codes. Only this one account signs in with a
// password instead (create it in Supabase > Authentication > Users with a password).
export const REVIEW_EMAIL = 'review@stripeysociety.com';
