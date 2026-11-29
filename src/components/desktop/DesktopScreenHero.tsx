import type React from 'react';

export type ScreenHeroProps = {
  title: string;
  subtitle?: string;
  badge?: string;
  right?: React.ReactNode;
  onBack: () => void;
  pathname: string;
};

/** Desktop only (DesktopScreenHero.web.tsx). */
export function DesktopScreenHero(_props: ScreenHeroProps) {
  return null;
}
