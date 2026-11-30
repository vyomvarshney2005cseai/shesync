// ============================================================
// Phone, tablet or desktop layout.
//
// Phone apps (iOS/Android) always use the phone layout. On the web the
// layout viewport width decides: under 768px the phone layout, 768–959px a
// two-column tablet layout, 960px and up the desktop website.
// (960, not 1024: Chrome's "Desktop site" on a phone gives a 980px-wide page.)
// ============================================================
import { useSyncExternalStore } from 'react';
import { Platform, useWindowDimensions } from 'react-native';

export type Breakpoint = 'mobile' | 'tablet' | 'desktop';

export interface ViewportSize {
  width: number;
  height: number;
}

export const BREAKPOINTS = { tablet: 768, desktop: 960 } as const;

const ZERO_SIZE: ViewportSize = { width: 0, height: 0 };
let cachedWebSize: ViewportSize = ZERO_SIZE;

/**
 * Browser CSS layout viewport dimensions (unaffected by pinch or overview zoom).
 *
 * react-native-web's useWindowDimensions() multiplies visualViewport.width by
 * visualViewport.scale, which collapses a zoomed-out 980px "Desktop site" page
 * back down to the phone's physical screen width (~390px) and traps the app
 * in mobile layout.
 */
export function webViewportSize(): ViewportSize {
  const doc = typeof document !== 'undefined' ? document.documentElement : undefined;
  const win = typeof window !== 'undefined' ? window : undefined;
  return {
    width: Math.max(doc?.clientWidth || 0, win?.innerWidth || 0),
    height: Math.max(doc?.clientHeight || 0, win?.innerHeight || 0),
  };
}

function getWebViewportSnapshot(): ViewportSize {
  if (Platform.OS !== 'web') return ZERO_SIZE;
  const next = webViewportSize();
  if (next.width !== cachedWebSize.width || next.height !== cachedWebSize.height) {
    cachedWebSize = next;
  }
  return cachedWebSize;
}

function getServerSnapshot(): ViewportSize {
  return ZERO_SIZE;
}

function subscribeWebViewport(onChange: () => void): () => void {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return () => {};
  window.addEventListener('resize', onChange);
  window.addEventListener('orientationchange', onChange);
  window.visualViewport?.addEventListener('resize', onChange);
  const queries = [BREAKPOINTS.tablet, BREAKPOINTS.desktop]
    .map((bp) => window.matchMedia?.(`(min-width: ${bp}px)`))
    .filter((q): q is MediaQueryList => !!q);
  queries.forEach((q) => q.addEventListener?.('change', onChange));
  return () => {
    window.removeEventListener('resize', onChange);
    window.removeEventListener('orientationchange', onChange);
    window.visualViewport?.removeEventListener('resize', onChange);
    queries.forEach((q) => q.removeEventListener?.('change', onChange));
  };
}

/** Layout viewport dimensions: native uses React Native's metrics; web uses the CSS layout viewport. */
export function useViewportDimensions(): ViewportSize {
  const native = useWindowDimensions();
  const web = useSyncExternalStore(subscribeWebViewport, getWebViewportSnapshot, getServerSnapshot);
  if (Platform.OS !== 'web') return { width: native.width, height: native.height };
  return web.width > 0 ? web : { width: native.width, height: native.height };
}

/** Pure version of the rule, for tests and for code outside components. */
export function breakpointFor(width: number, os: string = Platform.OS): Breakpoint {
  if (os !== 'web') return 'mobile';
  if (width >= BREAKPOINTS.desktop) return 'desktop';
  if (width >= BREAKPOINTS.tablet) return 'tablet';
  return 'mobile';
}

/** Re-renders when the window crosses a breakpoint. */
export function useBreakpoint(): Breakpoint {
  const { width } = useViewportDimensions();
  return breakpointFor(width);
}

/** Routes that keep a simple centred column on wide screens (sign-in and setup). */
export const CENTRED_ROUTES = ['/welcome', '/login', '/signup', '/forgot-password', '/assessment', '/sync-result'];

/** Max width of a single content column: phone 520, tablet 720, desktop 760. */
export function contentWidthFor(bp: Breakpoint): number {
  return bp === 'desktop' ? 760 : bp === 'tablet' ? 720 : 520;
}
