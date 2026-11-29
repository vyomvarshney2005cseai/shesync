import type React from 'react';
import type { ArtName, ArtTone } from './artNames';

export type SplitPageProps = {
  eyebrow: string;
  title: string;
  subtitle?: string;
  left: React.ReactNode;
  right: React.ReactNode;
  /** Width of the right column (default 420). */
  rightWidth?: number;
  /** The illustrated woman at the top. */
  art?: ArtName;
  tone?: ArtTone;
  actions?: React.ReactNode;
};

/** Desktop only (DesktopSplitPage.web.tsx); phones never render it. */
export function DesktopSplitPage(_props: SplitPageProps) {
  return null;
}
