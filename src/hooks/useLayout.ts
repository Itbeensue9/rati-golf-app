import { useWindowDimensions } from 'react-native';

/** Screens at least this wide (a laptop or desktop browser) get the desktop layout. */
export const DESKTOP_MIN_WIDTH = 1024;

export function useIsDesktop() {
  return useWindowDimensions().width >= DESKTOP_MIN_WIDTH;
}
