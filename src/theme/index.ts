// One place for colors and spacing so the whole app stays consistent.
// Clean dark look: true black background, one accent color, thin dividers.
export const colors = {
  bg: '#000000',
  surface: '#121214', // search bar, inputs, tab bar
  surfaceAlt: '#1C1C1F', // pressed / raised elements
  border: '#1F1F23', // thin dividers between rows
  text: '#FFFFFF',
  textMuted: '#8D8D94',
  accent: '#2EE6A6', // mint green, the brand color
  accentSoft: 'rgba(46,230,166,0.14)',
  gold: '#F5B83D', // coach
  goldSoft: 'rgba(245,184,61,0.16)',
  warn: '#FF8A4C',
  warnSoft: 'rgba(255,138,76,0.16)',
  white: '#FFFFFF',
};

export const radius = { sm: 10, md: 14, lg: 20, pill: 999 };
export const space = (n: number) => n * 4;
