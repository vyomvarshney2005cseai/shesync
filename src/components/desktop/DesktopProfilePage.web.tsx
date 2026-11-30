import React from 'react';
import { Text, View } from 'react-native';
import { Theme, createStyles } from '@/constants/theme';
import { useViewportDimensions } from '@/hooks/useBreakpoint';
import { Arch } from './Arch';
import { ART } from './art';
import { Container, DesktopPage } from './DesktopPage';
import { CurveBottom } from './Shapes';
import { Eyebrow, SerifHeading } from './Type';
import type { ProfilePageProps, ProfileSection } from './DesktopProfilePage';

export type { ProfilePageProps, ProfileSection } from './DesktopProfilePage';

function Section({ s }: { s: ProfileSection }) {
  return (
    <View style={styles.section} role="region" aria-label={s.title}>
      <Eyebrow>{s.eyebrow}</Eyebrow>
      <SerifHeading level={2} size="M">
        {s.title}
      </SerifHeading>
      <View style={styles.sectionBody}>{s.node}</View>
    </View>
  );
}

/**
 * Desktop Profile: a hero with her photo, name, backup status and an arch
 * illustration, then her Unnmegh (left) and preferences + settings (right).
 */
export function DesktopProfilePage({ name, subtitle, avatar, actions, left, right }: ProfilePageProps) {
  const { width } = useViewportDimensions();
  const archW = width >= 1280 ? 320 : 280;
  return (
    <DesktopPage>
      <View style={styles.hero}>
        <Container style={styles.heroRow}>
          <View style={styles.heroText}>
            <View style={styles.idRow}>
              {avatar}
              <View style={styles.idText}>
                <Eyebrow>Your profile</Eyebrow>
                <SerifHeading level={1} size="L">
                  {name}
                </SerifHeading>
                <Text style={styles.subtitle}>{subtitle}</Text>
              </View>
            </View>
            <View style={styles.actions}>{actions}</View>
          </View>
          <View style={[styles.art, { width: archW + 100 }]}>
            <Arch
              image={ART.tea}
              label="Illustration: a young woman relaxing with a cup of tea"
              width={archW}
              height={Math.round(archW * 1.2)}
              tone="peach"
              botanical="left"
              dots="right"
              tape={false}
            />
          </View>
        </Container>
      </View>
      <View style={styles.body}>
        <CurveBottom color={Theme.colors.cream} />
        <Container style={styles.cols}>
          <View style={styles.col}>
            {left.map((s) => (
              <Section key={s.id} s={s} />
            ))}
          </View>
          <View style={styles.col}>
            {right.map((s) => (
              <Section key={s.id} s={s} />
            ))}
          </View>
        </Container>
      </View>
    </DesktopPage>
  );
}

const styles = createStyles(() => ({
  hero: { backgroundColor: Theme.colors.cream, paddingTop: Theme.space.xxl },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: Theme.space.xxl },
  heroText: { flex: 1, gap: Theme.space.lg, position: 'relative' },
  idRow: { flexDirection: 'row', alignItems: 'center', gap: Theme.space.lg },
  idText: { flex: 1, gap: Theme.space.xxs },
  subtitle: { ...Theme.type.bodyL, color: Theme.colors.textSecondary },
  actions: { maxWidth: 520, gap: Theme.space.sm },
  art: { alignItems: 'flex-end', paddingRight: 44 },
  body: { backgroundColor: Theme.colors.card, paddingBottom: Theme.space.xxxl },
  cols: { paddingTop: Theme.space.lg, flexDirection: 'row', alignItems: 'flex-start', gap: Theme.space.xxl },
  col: { flex: 1, minWidth: 0, gap: Theme.space.xxl },
  section: { gap: Theme.space.xs },
  sectionBody: { marginTop: Theme.space.sm, gap: Theme.space.sm },
}));
