import React from 'react';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { DesktopFooter } from './DesktopFooter';

/** The website footer at the end of a page, on desktops only. */
export function DesktopFooterSlot() {
  return useBreakpoint() === 'desktop' ? <DesktopFooter /> : null;
}
