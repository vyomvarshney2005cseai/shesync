import React from 'react';
import { Text, View } from 'react-native';
import { Theme, createStyles } from '@/constants/theme';
import { Container, DesktopPage } from './DesktopPage';
import { Eyebrow, SerifHeading } from './Type';
import type { SplitPageProps } from './DesktopSplitPage';

export type { SplitPageProps } from './DesktopSplitPage';

/** Desktop two-column page (e.g. the calendar on the left, details on the right). */
export function DesktopSplitPage({ eyebrow, title, subtitle, left, right, rightWidth = 420 }: SplitPageProps) {
  return (
    <DesktopPage>
      <View style={styles.headBand}>
        <Container style={styles.head}>
          <Eyebrow>{eyebrow}</Eyebrow>
          <SerifHeading level={1} size="L">
            {title}
          </SerifHeading>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </Container>
      </View>
      <Container style={styles.row}>
        <View style={styles.left}>{left}</View>
        <View style={[styles.right, { width: rightWidth }]}>{right}</View>
      </Container>
    </DesktopPage>
  );
}

const styles = createStyles(() => ({
  headBand: { backgroundColor: Theme.colors.cream, paddingTop: Theme.space.xxl, paddingBottom: Theme.space.lg },
  head: { gap: Theme.space.xs },
  subtitle: { ...Theme.type.bodyL, color: Theme.colors.textSecondary, maxWidth: 640 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: Theme.space.xl, paddingTop: Theme.space.md },
  left: { flex: 1, minWidth: 0 },
  right: { gap: Theme.space.md, ...({ position: 'sticky', top: Theme.space.lg } as object) },
}));
