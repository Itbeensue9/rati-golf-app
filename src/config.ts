import type { ImageSourcePropType } from 'react-native';

// Change the app's name here and it updates on every screen.
// (Also update "name" in app.json for the home-screen label.)
export const APP_NAME = 'Stripey Society';
export const GREETING = 'Welcome back to the Society'; // line above the app name on Home
export const COACH_NAME = 'Coach Rati';

// Rati's photo, shown on Home, course pages, lesson videos and coach answers.
// To add it: put a square photo at assets/coach.jpg and change null to require('../assets/coach.jpg').
// Until then the app shows a gold monogram in its place.
export const COACH_PHOTO: ImageSourcePropType | null = null;

// 1-on-1 coaching happens on Skillest, not in this app. These links come from Rati's Skillest account.
export const SKILLEST_BOOKING_URL = 'https://skillest.com/@ratigolf/bookings';
export const SKILLEST_INTRO_CALL_URL = 'https://skillest.com/@ratigolf/bookings/con-L4unAbWLvGj7eSoxb';
