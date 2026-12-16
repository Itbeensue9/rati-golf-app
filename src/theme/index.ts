// One place for colors, fonts and spacing so the whole app stays consistent.
// Upscale look: deep black, warm ivory text, champagne gold accent,
// One typeface everywhere (Inter); only the logo image has its own lettering.
export const colors = {
  bg: '#0A0A0A',
  surface: '#141414', // search bar, inputs, tab bar
  surfaceAlt: '#1D1D1D', // pressed / raised elements
  border: '#262420', // thin dividers between rows
  hairline: 'rgba(201,169,110,0.22)', // gold hairline borders
  text: '#F4EFE6', // warm ivory
  textMuted: '#ADA698', // brighter so it reads outdoors at the range
  accent: '#C9A96E', // champagne gold, the brand color
  accentSoft: 'rgba(201,169,110,0.14)',
  gold: '#C9A96E', // coach
  goldSoft: 'rgba(201,169,110,0.16)',
  warn: '#A9A398',
  warnSoft: 'rgba(169,163,152,0.14)',
  white: '#FFFFFF',
  // Course artwork: one warm charcoal gradient for every course, so the app stays uniform.
  artTop: '#2B2824',
  artBottom: '#0E0E0E',
  // Things that need your attention (unread dots, counts, "New" tags) use the brand gold,
  // not red, so good news never looks like an alarm.
  alert: '#D9B877',
  alertSoft: 'rgba(217,184,119,0.14)',
  alertText: '#0A0A0A', // text on an alert-colored badge
  // Real errors only (a sign-in code that didn't work).
  error: '#FF6B6B',
  // Mowing stripes on course artwork.
  stripe: 'rgba(255,255,255,0.028)',
};

export const fonts = {
  display: 'Inter_600SemiBold',
  displayItalic: 'Inter_400Regular',
  body: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
};

export const radius = { sm: 8, md: 12, lg: 18, pill: 999 };
export const space = (n: number) => n * 4;
