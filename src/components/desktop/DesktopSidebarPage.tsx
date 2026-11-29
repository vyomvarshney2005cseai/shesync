import type React from 'react';
import type { BrandIconName } from '@/components/icons/BrandIcon';
import type { ArtName, ArtTone } from './artNames';

export type SidebarSection = {
  id: string;
  label: string;
  icon: BrandIconName;
  node: React.ReactNode;
  /** Spans both columns of the grid. */
  wide?: boolean;
};

export type SidebarPageProps = {
  eyebrow: string;
  title: string;
  subtitle?: string;
  sections: SidebarSection[];
  /** Section to show first (e.g. from ?section=). */
  initial?: string;
  /** Extra links under the sidebar. */
  sidebarFooter?: React.ReactNode;
  /** The illustrated woman at the top. */
  art?: ArtName;
  tone?: ArtTone;
  actions?: React.ReactNode;
};

/** Desktop only (DesktopSidebarPage.web.tsx); phones never render it. */
export function DesktopSidebarPage(_props: SidebarPageProps) {
  return null;
}
