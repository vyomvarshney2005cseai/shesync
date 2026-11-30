import React from 'react';
import { Image, Text, View } from 'react-native';
import { usePathname } from 'expo-router';
import { Theme, createStyles } from '@/constants/theme';
import { ART_LABELS, type ArtName, type ArtTone } from '@/components/desktop/artNames';
import { GIRLS, SPARKLES } from './images';
import { Float, Twinkle } from './Motion';

export type PageArtSpec = { art: ArtName; tone: ArtTone; eyebrow: string; line: string };

/** Which illustrated woman greets her on each page (phone and tablet; desktop pages have their own). */
export const PAGE_ART: Record<string, PageArtSpec> = {
  '/': { art: 'journal', tone: 'pink', eyebrow: 'Made for you', line: 'Your cycle, understood — privately.' },
  '/move': { art: 'stretch', tone: 'peach', eyebrow: 'Move with your cycle', line: 'Gentle sessions that fit how you feel today.' },
  '/mind': { art: 'meditate', tone: 'lilac', eyebrow: 'Breathe', line: 'Calm videos, games and someone to talk to.' },
  '/report': { art: 'phone', tone: 'lilac', eyebrow: 'For your doctor', line: 'Your last 90 days, ready to share.' },
  '/profile': { art: 'tea', tone: 'peach', eyebrow: 'Just for you', line: 'Your choices, your privacy, your pace.' },
  '/settings': { art: 'tea', tone: 'peach', eyebrow: 'Make it yours', line: 'Reminders, privacy and your data — all here.' },
  '/privacy': { art: 'shield', tone: 'lilac', eyebrow: 'Your privacy comes first', line: 'No ads. No selling. No tracking — ever.' },
  '/privacy-dashboard': { art: 'shield', tone: 'sage', eyebrow: 'Your data', line: 'See exactly what Unnmegh keeps — and where.' },
  '/data': { art: 'shield', tone: 'sage', eyebrow: 'Your data, your call', line: 'Export a copy or delete everything, any time.' },
  '/app-lock': { art: 'shield', tone: 'lilac', eyebrow: 'Only you', line: 'Lock Unnmegh so no one else can open it.' },
  '/pad-care': { art: 'tea', tone: 'pink', eyebrow: 'Pad Care', line: 'Gentle reminders, zero judgement.' },
  '/log-cycle': { art: 'journal', tone: 'pink', eyebrow: 'Period calendar', line: 'Tap the days — predictions update as you go.' },
  '/health-check': { art: 'journal', tone: 'sage', eyebrow: 'One minute', line: 'A few questions to know when to see a doctor.' },
  '/care': { art: 'phone', tone: 'lilac', eyebrow: 'Care Connect', line: 'Find a gynaecologist or someone to talk to.' },
  '/pcos': { art: 'journal', tone: 'sage', eyebrow: 'PCOS', line: 'Understand the signs, gently and clearly.' },
  '/confidence': { art: 'phone', tone: 'pink', eyebrow: 'You’ve got this', line: 'Small steps that build real confidence.' },
  '/fitness': { art: 'stretch', tone: 'peach', eyebrow: 'Fitness', line: 'Strong, at your own pace.' },
  '/games': { art: 'meditate', tone: 'lilac', eyebrow: 'Mind games', line: 'Five calm minutes for your brain.' },
  '/study': { art: 'study', tone: 'sage', eyebrow: 'Study focus', line: 'Focus with your cycle, not against it.' },
  '/exams': { art: 'study', tone: 'sage', eyebrow: 'Exams', line: 'Plan around your period, stress less.' },
  '/notifications': { art: 'phone', tone: 'lilac', eyebrow: 'For you', line: 'Reminders and tips from your own cycle.' },
  '/leave-note': { art: 'journal', tone: 'peach', eyebrow: 'Leave note', line: 'Ask for a day off — kindly and clearly.' },
};

const TONE = { pink: 'archPink', peach: 'archPeach', lilac: 'archLilac', sage: 'archSage' } as const;

/**
 * A small illustrated banner under the page title: an original
 * illustration of an Indian woman in an arch, gently floating, with
 * twinkling sparkles (no motion when reduce motion is on).
 * With no `spec`, it picks the one for the current page (or shows nothing).
 */
export function PageArt({ spec }: { spec?: PageArtSpec }) {
  const pathname = usePathname();
  const s = spec ?? PAGE_ART[pathname];
  if (!s) return null;
  return (
    <View style={[styles.card, { backgroundColor: Theme.colors[TONE[s.tone]] }]}>
      <View style={styles.text}>
        <Text style={styles.eyebrow}>{s.eyebrow}</Text>
        <Text style={styles.line}>{s.line}</Text>
      </View>
      <View style={styles.arch}>
        <Float style={styles.figure}>
          <Image source={GIRLS[s.art]} accessibilityLabel={ART_LABELS[s.art]} role="img" resizeMode="cover" style={styles.img} />
        </Float>
      </View>
      <Twinkle style={styles.sparkles}>
        <Image source={SPARKLES} resizeMode="contain" style={styles.sparklesImg} aria-hidden />
      </Twinkle>
    </View>
  );
}

const W = 96;
const styles = createStyles(() => ({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderRadius: 24,
    paddingLeft: 18,
    paddingRight: 14,
    paddingTop: 12,
    height: 120,
    overflow: 'hidden',
    marginBottom: 16,
  },
  text: { flex: 1, alignSelf: 'center', gap: 4, paddingRight: 8 },
  eyebrow: { fontSize: 12, lineHeight: 16, fontWeight: '800', letterSpacing: 1.2, textTransform: 'uppercase', color: Theme.colors.primaryDark },
  line: { fontSize: 17, lineHeight: 23, fontWeight: '700', color: Theme.colors.textPrimary },
  arch: {
    width: W,
    height: 108,
    borderTopLeftRadius: W / 2,
    borderTopRightRadius: W / 2,
    backgroundColor: Theme.colors.card,
    overflow: 'hidden',
  },
  figure: { position: 'absolute', left: 0, bottom: -10, width: W, height: (W * 4) / 3 + 10 },
  img: { width: W, height: (W * 4) / 3 + 10 },
  sparkles: { position: 'absolute', right: W + 4, top: 10, width: 34, height: 28 },
  sparklesImg: { width: 34, height: 28 },
}));
