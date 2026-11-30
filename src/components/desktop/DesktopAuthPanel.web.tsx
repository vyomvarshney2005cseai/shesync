import React from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { router, usePathname } from 'expo-router';
import { Check } from 'lucide-react-native';
import { Theme, createStyles, themed } from '@/constants/theme';
import { useViewportDimensions } from '@/hooks/useBreakpoint';
import { WelcomeHero } from '@/components/art/WelcomeArt';
import type { PressState } from '@/components/ds/interaction';
import { ROUTES } from '@/lib/routes';
import { Arch } from './Arch';
import { ART } from './art';
import { ART_LABELS, type ArtName, type ArtTone } from './artNames';
import { useDesktopFonts } from './fonts';
import { anim } from './motion';

const COPY: Record<string, { art: ArtName; tone: ArtTone; title: string; body: string }> = {
  '/welcome': { art: 'journal', tone: 'pink', title: 'Your cycle, understood — privately.', body: 'Periods, mood and wellbeing in one calm place — in English, Hinglish and हिन्दी.' },
  '/login': { art: 'tea', tone: 'peach', title: 'Welcome back.', body: 'Pick up where you left off. Everything you logged is waiting for you.' },
  '/signup': { art: 'shield', tone: 'lilac', title: 'Your space, protected.', body: 'An account only adds a backup. Your app-lock PIN, chats and voice notes still never leave your device.' },
  '/forgot-password': { art: 'phone', tone: 'lilac', title: 'Let’s get you back in.', body: 'We’ll send a reset link to your email. Nothing you logged is lost.' },
  '/assessment': { art: 'journal', tone: 'sage', title: 'A few questions, then Unnmegh fits you.', body: 'Skip anything you like. Your answers stay on this device unless you choose a backup.' },
  '/sync-result': { art: 'tea', tone: 'peach', title: 'Here’s what we learned.', body: 'Your plan is ready. You can change any answer later in your profile.' },
};

const POINTS = ['Stays on this device unless you choose a backup', 'No ads, no selling, no tracking SDKs', 'Delete everything any time'];

/** Sign-in and setup on a laptop: an illustrated, reassuring left half; the form stays on the right. */
export function DesktopAuthPanel() {
  useDesktopFonts();
  const pathname = usePathname();
  const { width } = useViewportDimensions();
  const c = COPY[pathname] ?? COPY['/welcome'];
  const archW = width >= 1280 ? 280 : 230;
  return (
    <View style={styles.panel} role="complementary" aria-label="About Unnmegh">
      <View style={styles.inner} {...anim('rise')}>
        <View style={styles.brand}>
          <Image source={ART.logoMark} style={styles.logo} aria-hidden />
          <Text style={styles.wordmark}>Unnmegh</Text>
        </View>
        <Text style={styles.title} role="heading" aria-level={2}>
          {c.title}
        </Text>
        <Text style={styles.body}>{c.body}</Text>
        {pathname === '/welcome' ? (
          <View style={styles.heroRow}>
            <WelcomeHero width={width >= 1280 ? 440 : 380} pageColor={Theme.colors.blush} mistColor={themed('#FFFFFF')} />
          </View>
        ) : (
        <View style={styles.artRow}>
          <Arch image={ART[c.art]} label={ART_LABELS[c.art]} width={archW} height={Math.round(archW * 1.15)} tone={c.tone} botanical="left" dots="right" tape={false} />
        </View>
        )}
        <View style={styles.points}>
          {POINTS.map((p) => (
            <View key={p} style={styles.point}>
              <View style={styles.tick}>
                <Check size={14} color={Theme.colors.onPrimary} />
              </View>
              <Text style={styles.pointText}>{p}</Text>
            </View>
          ))}
        </View>
        <Pressable onPress={() => router.push(ROUTES.privacy)} role="link" style={styles.linkHit}>
          {(s: PressState) => <Text style={[styles.link, s.hovered && styles.linkHover]}>Read our privacy promise →</Text>}
        </Pressable>
      </View>
    </View>
  );
}

const styles = createStyles(() => ({
  panel: { flex: 1, backgroundColor: Theme.colors.blush, justifyContent: 'center', alignItems: 'center', paddingHorizontal: Theme.space.xxl, overflow: 'hidden' },
  inner: { width: '100%', maxWidth: 520, gap: Theme.space.sm, paddingVertical: Theme.space.xl },
  brand: { flexDirection: 'row', alignItems: 'center', gap: Theme.space.xs, marginBottom: Theme.space.md },
  logo: { width: 36, height: 36 },
  wordmark: { fontFamily: Theme.fonts.serif, fontSize: 26, lineHeight: 32, color: Theme.colors.plumInk, fontWeight: '600' },
  title: { fontFamily: Theme.fonts.serif, ...Theme.type.displayL, color: Theme.colors.plumInk, fontWeight: '600' },
  body: { ...Theme.type.bodyL, color: Theme.colors.textSecondary },
  heroRow: { alignItems: 'center', marginVertical: Theme.space.md },
  artRow: { alignItems: 'center', marginVertical: Theme.space.lg, paddingHorizontal: 60 },
  points: { gap: 8 },
  point: { flexDirection: 'row', alignItems: 'center', gap: Theme.space.xs },
  tick: { width: 22, height: 22, borderRadius: 11, backgroundColor: Theme.colors.primary, alignItems: 'center', justifyContent: 'center' },
  pointText: { ...Theme.type.body, color: Theme.colors.textPrimary },
  linkHit: { minHeight: Theme.touch, justifyContent: 'center', alignSelf: 'flex-start' },
  link: { ...Theme.type.label, color: Theme.colors.primaryDark },
  linkHover: { textDecorationLine: 'underline' },
}));
