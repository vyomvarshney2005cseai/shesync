import React from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { Link, type Href } from 'expo-router';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { ArrowRight } from 'lucide-react-native';
import { Theme, createStyles, fixedColor } from '@/constants/theme';
import type { PressState } from '@/components/ds/interaction';
import { useReduceMotion } from '@/lib/motion';
import { ART } from '../art';
import { Container } from '../DesktopPage';

type Item = { title: string; body: string; href: Href; image: number; tone: 'archPeach' | 'archLilac' | 'archSage'; label: string };

const ITEMS: Item[] = [
  { title: 'Move with your cycle', body: 'Workouts that change with your phase and energy.', href: '/move' as Href, image: ART.stretch, tone: 'archPeach', label: 'Illustration: a young woman stretching' },
  { title: 'Calm your mind', body: 'Breathing, grounding, calming videos and games.', href: '/mind' as Href, image: ART.meditate, tone: 'archLilac', label: 'Illustration: a young woman meditating' },
  { title: 'Study smarter', body: 'Focus timer, exam planner and period-day tips.', href: '/study' as Href, image: ART.study, tone: 'archSage', label: 'Illustration: a young woman studying with headphones' },
];

function Tile({ it, reduce }: { it: Item; reduce: boolean }) {
  return (
    <Link href={it.href} asChild>
      <Pressable role="link" accessibilityLabel={`${it.title}. ${it.body}`} style={styles.hit}>
        {(s: PressState) => {
          const on = !!(s.hovered || s.focused);
          return (
            <View style={[styles.tile, { backgroundColor: Theme.colors[it.tone] }]}>
              <Image
                source={it.image}
                accessibilityLabel={it.label}
                role="img"
                resizeMode="cover"
                style={[styles.img, on && !reduce && styles.imgOn]}
              />
              <View style={styles.shade} aria-hidden>
                <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 10 10">
                  <Defs>
                    <LinearGradient id={`g-${it.tone}`} x1="0" y1="0" x2="0" y2="1">
                      <Stop offset="0" stopColor="#2A1024" stopOpacity="0" />
                      <Stop offset="0.5" stopColor="#2A1024" stopOpacity="0.7" />
                      <Stop offset="1" stopColor="#2A1024" stopOpacity="0.9" />
                    </LinearGradient>
                  </Defs>
                  <Rect x="0" y="0" width="10" height="10" fill={`url(#g-${it.tone})`} />
                </Svg>
              </View>
              <View style={styles.caption}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{it.title}</Text>
                  <Text style={styles.body}>{it.body}</Text>
                </View>
                <View style={[styles.arrow, on && styles.arrowOn]}>
                  <ArrowRight size={22} color={on ? '#2A1024' : '#FFFFFF'} />
                </View>
              </View>
            </View>
          );
        }}
      </Pressable>
    </Link>
  );
}

/** "Explore Unnmegh": three tall illustrated tiles (Move, Mind, Study). */
export function Explore() {
  const reduce = useReduceMotion();
  return (
    <View style={styles.band} role="region" aria-label="Explore Unnmegh">
      <Container>
        <View style={styles.head}>
          <Text role="heading" aria-level={2} style={styles.heading}>
            Explore Unnmegh
          </Text>
          <View style={styles.rule} aria-hidden />
        </View>
        <View style={styles.row}>
          {ITEMS.map((it) => (
            <Tile key={it.title} it={it} reduce={reduce} />
          ))}
        </View>
      </Container>
    </View>
  );
}

const styles = createStyles(() => ({
  band: { backgroundColor: Theme.colors.card, paddingVertical: Theme.space.xxxl },
  head: { flexDirection: 'row', alignItems: 'center', gap: Theme.space.lg, marginBottom: Theme.space.xl },
  heading: { fontSize: 22, lineHeight: 28, fontWeight: '800', letterSpacing: 4, textTransform: 'uppercase', color: Theme.colors.plumInk },
  rule: { flex: 1, height: 2, backgroundColor: Theme.colors.plumInk, opacity: 0.85 },
  row: { flexDirection: 'row', gap: Theme.space.lg },
  hit: { flex: 1, borderRadius: Theme.radius.xl },
  tile: { flex: 1, aspectRatio: 0.78, borderRadius: Theme.radius.xl, overflow: 'hidden', justifyContent: 'flex-end' },
  img: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', ...({ transitionProperty: 'transform', transitionDuration: '260ms' } as object) },
  imgOn: { transform: [{ scale: 1.04 }] },
  shade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '46%' },
  caption: { flexDirection: 'row', alignItems: 'flex-end', gap: Theme.space.sm, padding: Theme.space.lg },
  title: { fontSize: 28, lineHeight: 32, fontWeight: '800', textTransform: 'uppercase', color: fixedColor('#FFFFFF'), letterSpacing: 0.3 },
  body: { ...Theme.type.body, color: fixedColor('#FFFFFF'), marginTop: Theme.space.xxs },
  arrow: { width: 48, height: 48, borderRadius: 24, borderWidth: 2, borderColor: fixedColor('#FFFFFF'), alignItems: 'center', justifyContent: 'center' },
  arrowOn: { backgroundColor: fixedColor('#FFFFFF') },
}));
