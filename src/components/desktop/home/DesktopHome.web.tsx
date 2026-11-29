import React from 'react';
import { Theme } from '@/constants/theme';
import { CardBoundary } from '@/components/errors/FriendlyError';
import { DesktopPage } from '../DesktopPage';
import { useHomeData } from './homeData';
import { Hero } from './Hero';
import { Welcome } from './Welcome';
import { PlumBand } from './PlumBand';
import { HelpCards } from './HelpCards';
import { Explore } from './Explore';
import { Personalise } from './Personalise';
import { PrivacyStrip } from './PrivacyStrip';

/**
 * Desktop (≥ 1024px) home: the dashboard laid out like a website —
 * hero with her cycle, stats, what Unnmegh does, care cards, explore
 * tiles and personalisation, then the footer.
 */
export function DesktopHome() {
  const d = useHomeData();
  return (
    <DesktopPage>
      <CardBoundary><Hero d={d} /></CardBoundary>
      <CardBoundary><PrivacyStrip /></CardBoundary>
      <CardBoundary><Welcome d={d} /></CardBoundary>
      <CardBoundary><PlumBand above={Theme.colors.card} below={Theme.colors.cream} /></CardBoundary>
      <CardBoundary><HelpCards /></CardBoundary>
      <CardBoundary><Explore /></CardBoundary>
      <CardBoundary><Personalise d={d} /></CardBoundary>
    </DesktopPage>
  );
}
