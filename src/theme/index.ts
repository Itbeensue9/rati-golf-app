// One place for colors, fonts and spacing so the whole app stays consistent.
// Upscale look: deep black, warm ivory text, champagne gold accent,
// serif headings (Playfair Display) with a clean sans body (Inter).
export const colors = {
  bg: '#0A0A0A',
  surface: '#141414', // search bar, inputs, tab bar
  surfaceAlt: '#1D1D1D', // pressed / raised elements
  border: '#262420', // thin dividers between rows
  hairline: 'rgba(201,169,110,0.22)', // gold hairline borders
  text: '#F4EFE6', // warm ivory
  textMuted: '#8E887E',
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
  // The one "pop" color: only for things that need your attention
  // (unread dots, notification counts, "New" tags).
  alert: '#FF3B3B',
  alertSoft: 'rgba(255,59,59,0.16)',
};

export const fonts = {
  display: 'PlayfairDisplay_600SemiBold',
  displayItalic: 'PlayfairDisplay_400Regular_Italic',
  body: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
};

export const radius = { sm: 8, md: 12, lg: 18, pill: 999 };
export const space = (n: number) => n * 4;
