import React from 'react';

/**
 * Phones keep their bottom sheets; the centred dialog is web-desktop only
 * (DesktopDialog.web.tsx). These stand-ins keep shared screens compiling.
 */
export function useEscapeToClose(_onClose: () => void, _enabled = true) {}

export function DesktopDialog({
  children,
}: {
  children: React.ReactNode;
  onClose: () => void;
  label: string;
  width?: number;
  fill?: boolean;
}) {
  return <>{children}</>;
}
