import type React from 'react';

export type SplitPageProps = {
  eyebrow: string;
  title: string;
  subtitle?: string;
  left: React.ReactNode;
  right: React.ReactNode;
  /** Width of the right column (default 420). */
  rightWidth?: number;
};

/** Desktop only (DesktopSplitPage.web.tsx); phones never render it. */
export function DesktopSplitPage(_props: SplitPageProps) {
  return null;
}
