import type React from 'react';

export type ProfileSection = { id: string; eyebrow: string; title: string; node: React.ReactNode };

export type ProfilePageProps = {
  /** Her name, or "Trying Unnmegh" for a guest. */
  name: string;
  subtitle: string;
  /** The photo / initial button. */
  avatar: React.ReactNode;
  /** Backup status and account buttons under the name. */
  actions: React.ReactNode;
  left: ProfileSection[];
  right: ProfileSection[];
};

/** Desktop only (DesktopProfilePage.web.tsx); phones never render it. */
export function DesktopProfilePage(_props: ProfilePageProps) {
  return null;
}
