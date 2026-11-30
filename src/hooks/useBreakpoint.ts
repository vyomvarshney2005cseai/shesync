// ============================================================
// Phone, tablet or desktop layout.
//
// Phone apps (iOS/Android) always use the phone layout. On the web the
// window width decides: under 768px the phone layout, 768–959px a
// two-column tablet layout, 960px and up the desktop website.
// (960, not 1024: Chrome's "Desktop site" on a phone gives a 980px-wide page.)
// ============================================================
import { Platform, useWindowDimensions } from 'react-native';

export type Breakpoint = 'mobile' | 'tablet' | 'desktop';

export const BREAKPOINTS = { tablet: 768, desktop: 960 } as const;

/** Pure version of the rule, for tests and for code outside components. */
export function breakpointFor(width: number, os: string = Platform.OS): Breakpoint {
  if (os !== 'web') return 'mobile';
  if (width >= BREAKPOINTS.desktop) return 'desktop';
  if (width >= BREAKPOINTS.tablet) return 'tablet';
  return 'mobile';
}

/** Re-renders when the window crosses a breakpoint. */
export function useBreakpoint(): Breakpoint {
  const { width } = useWindowDimensions();
  return breakpointFor(width);
}

/** Routes that keep a simple centred column on wide screens (sign-in and setup). */
export const CENTRED_ROUTES = ['/welcome', '/login', '/signup', '/forgot-password', '/assessment', '/sync-result'];

/** Max width of a single content column: phone 520, tablet 720, desktop 760. */
export function contentWidthFor(bp: Breakpoint): number {
  return bp === 'desktop' ? 760 : bp === 'tablet' ? 720 : 520;
}
