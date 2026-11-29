import React from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { Link, type Href } from 'expo-router';
import { Theme, createStyles } from '@/constants/theme';
import { BrandIcon, type BrandIconName } from '@/components/icons/BrandIcon';
import type { PressState } from '@/components/ds/interaction';
import { useReduceMotion } from '@/lib/motion';
import { ART } from '../art';
import { Container } from '../DesktopPage';
import { Eyebrow, GhostWord, SerifHeading } from '../Type';

const CARDS: { icon: BrandIconName; title: string; body: string; href: Href; cta: string }[] = [
  { icon: 'calendar', title: 'Period calendar', body: 'Log a period in two taps and see predictions, PMS and fertile days.', href: '/log-cycle' as Href, cta: 'Open calendar' },
  { icon: 'padCare', title: 'Pad Care', body: 'A gentle change timer, product tips and when heavy flow needs a doctor.', href: '/pad-care' as Href, cta: 'Open Pad Care' },
  { icon: 'lotus', title: 'Mind & SOS', body: 'Breathing, grounding and one-tap calls to someone you trust.', href: '/mind' as Href, cta: 'Open Mind' },
  { icon: 'report', title: 'Doctor report', body: 'Your last 90 days on one page, ready to show your gynaecologist.', href: '/report' as Href, cta: 'Open report' },
];

function HelpCard({ c, reduce }: { c: (typeof CARDS)[number]; reduce: boolean }) {
  return (
    <Link href={c.href} asChild>
      <Pressable role="link" accessibilityLabel={`${c.title}. ${c.body}`} style={styles.hit}>
        {(s: PressState) => {
          const on = !!(s.hovered || s.focused || s.pressed);
          return (
            <View style={[styles.card, on && styles.cardOn, on && !reduce && styles.lift]}>
              <View style={[styles.iconWrap, on && styles.iconWrapOn]}>
                <BrandIcon
                  name={c.icon}
                  size={34}
                  color={on ? Theme.colors.onPrimary : Theme.colors.primaryDark}
                  accent={on ? Theme.colors.onPrimary : Theme.colors.primary}
                />
              </View>
              <Text style={[styles.title, on && styles.onText]}>{c.title}</Text>
              <Text style={[styles.body, on && styles.onText]}>{c.body}</Text>
              <Text style={[styles.cta, on && styles.onText]}>{c.cta} →</Text>
              {on ? <Image source={ART.sparkles} aria-hidden resizeMode="contain" style={styles.sparkle} /> : null}
            </View>
          );
        }}
      </Pressable>
    </Link>
  );
}

/** "Care that fits your cycle": four feature cards; the hovered or focused one lifts and turns rose. */
export function HelpCards() {
  const reduce = useReduceMotion();
  return (
    <View style={styles.band} role="region" aria-label="Ways Unnmegh can help">
      <Container>
        <View style={styles.head}>
          <GhostWord>Our care</GhostWord>
          <Eyebrow style={styles.center}>Ways we can help</Eyebrow>
          <SerifHeading style={styles.center}>Care that fits your cycle</SerifHeading>
        </View>
        <View style={styles.grid}>
          {CARDS.map((c) => (
            <HelpCard key={c.title} c={c} reduce={reduce} />
          ))}
        </View>
      </Container>
    </View>
  );
}

const styles = createStyles(() => ({
  band: { backgroundColor: Theme.colors.cream, paddingTop: Theme.space.xxxl, paddingBottom: Theme.space.xxxl },
  head: { alignItems: 'center', gap: Theme.space.sm, marginBottom: Theme.space.xxl, position: 'relative' },
  center: { textAlign: 'center' },
  grid: { flexDirection: 'row', gap: Theme.space.lg },
  hit: { flex: 1, borderRadius: Theme.radius.xl },
  card: {
    flex: 1,
    alignItems: 'center',
    gap: Theme.space.sm,
    paddingVertical: Theme.space.xl,
    paddingHorizontal: Theme.space.lg,
    borderRadius: Theme.radius.xl,
    borderTopLeftRadius: Theme.radius.xl,
    borderWidth: 1,
    borderColor: 'transparent',
    ...({ transitionProperty: 'transform, background-color', transitionDuration: '180ms' } as object),
  },
  cardOn: { backgroundColor: Theme.colors.primary, borderColor: Theme.colors.primary, borderTopLeftRadius: 56 },
  lift: { transform: [{ translateY: -6 }] },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Theme.colors.primaryLight,
    borderWidth: 1,
    borderColor: Theme.colors.archPink,
  },
  iconWrapOn: { backgroundColor: 'rgba(255,255,255,0.16)', borderColor: 'rgba(255,255,255,0.4)' },
  title: { fontFamily: Theme.fonts.serif, ...Theme.type.serifTitle, color: Theme.colors.plumInk, textAlign: 'center', marginTop: Theme.space.xs },
  body: { ...Theme.type.body, color: Theme.colors.textSecondary, textAlign: 'center' },
  cta: { ...Theme.type.label, color: Theme.colors.primaryDark, marginTop: Theme.space.xs },
  onText: { color: Theme.colors.onPrimary },
  sparkle: { position: 'absolute', left: -14, bottom: -18, width: 56, height: 46 },
}));
