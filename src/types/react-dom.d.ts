// Only createPortal is used (web-only, src/components/desktop/DesktopDialog.web.tsx).
// react-dom ships with Expo's web build; this avoids adding @types/react-dom.
declare module 'react-dom' {
  import type { ReactNode, ReactPortal } from 'react';
  export function createPortal(children: ReactNode, container: Element | DocumentFragment, key?: string | null): ReactPortal;
}
