import React from 'react';
import { View } from 'react-native';
import { Theme, createStyles } from '@/constants/theme';
import { Container, DesktopPage } from './DesktopPage';
import { DesktopHero } from './DesktopHero';
import type { SplitPageProps } from './DesktopSplitPage';

export type { SplitPageProps } from './DesktopSplitPage';

/** Desktop two-column page (e.g. the calendar on the left, details on the right). */
export function DesktopSplitPage({ eyebrow, title, subtitle, left, right, rightWidth = 420, art, tone, actions }: SplitPageProps) {
  return (
    <DesktopPage>
      <DesktopHero eyebrow={eyebrow} title={title} subtitle={subtitle} art={art} tone={tone} actions={actions} />
      <Container style={styles.row}>
        <View style={styles.left}>{left}</View>
        <View style={[styles.right, { width: rightWidth }]}>{right}</View>
      </Container>
    </DesktopPage>
  );
}

const styles = createStyles(() => ({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: Theme.space.xl, paddingTop: Theme.space.md },
  left: { flex: 1, minWidth: 0 },
  right: { gap: Theme.space.md, ...({ position: 'sticky', top: Theme.space.lg } as object) },
}));
