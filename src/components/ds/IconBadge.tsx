import React, { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import { createStyles, withAlpha } from '@/constants/theme';
import { BrandIcon, type BrandIconName } from '@/components/icons/BrandIcon';
import { BRAND_ICONS, type IconMotion } from '@/components/icons/brandIconData';
import { useReduceMotion } from '@/lib/motion';
import { usePressSignal } from './PressFeedback';
import { badgeColors, type BadgeTone } from './tones';

export { badgeColors, type BadgeTone } from './tones';

// A watercolour patch instead of a flat squircle: a soft paint shape, a
// faint second wash beside it and a light pencil outline. Varies per icon.
const PATCHES = [
  'M3.4 7.6C4.6 3.9 9.1 2.3 13.2 2.6C17.6 2.9 21.2 5.6 21.5 10.3C21.8 14.9 19.6 19.8 14.9 21.1C10.4 22.3 5.2 20.9 3.3 16.6C2.2 14 2.6 10.1 3.4 7.6Z',
  'M2.7 11.5C2.5 6.6 6.3 2.7 11.6 2.5C16.6 2.3 21.3 5.4 21.5 11C21.7 16.4 17.9 21.3 12.4 21.5C7.1 21.7 2.9 16.8 2.7 11.5Z',
  'M4.1 5.4C7.1 2.4 14.4 1.9 18.2 4.6C21.9 7.2 22.6 13.6 20.1 17.4C17.5 21.3 10.9 22.6 6.9 20.2C2.9 17.8 1.2 8.4 4.1 5.4Z',
];
const patchFor = (name: string) => [...name].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 3) % PATCHES.length;

/**
 * A feature icon in a soft squircle that adapts to light and dark mode.
 * Plays a small micro-interaction (bell rings, sparkle spins, heart pulses …)
 * when its card or button is pressed or hovered — unless the phone asks
 * for reduced motion.
 */
export function IconBadge({
  name,
  tone = 'rose',
  size = 44,
  label,
  motion,
}: {
  name: BrandIconName;
  tone?: BadgeTone;
  /** Container size; the icon is about 55% of it. */
  size?: number;
  label?: string;
  motion?: IconMotion;
}) {
  const { fg, bg } = badgeColors(tone);
  const signal = usePressSignal();
  const reduce = useReduceMotion();
  const kind = motion ?? BRAND_ICONS[name].motion;
  const [t] = useState(() => new Animated.Value(0));
  // The signal starts at 0 for every card; only a press or hover moves it.
  const [startSignal] = useState(signal);

  useEffect(() => {
    if (signal === startSignal) return;
    if (reduce || kind === 'none') return;
    t.setValue(0);
    Animated.timing(t, {
      toValue: 1,
      duration: kind === 'ring' ? 600 : kind === 'spin' ? 650 : 320,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [signal, startSignal, reduce, kind, t]);

  const transform =
    kind === 'ring'
      ? [{ rotate: t.interpolate({ inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1], outputRange: ['0deg', '-14deg', '12deg', '-8deg', '4deg', '0deg'] }) }]
      : kind === 'pulse'
      ? [{ scale: t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.16, 1] }) }]
      : kind === 'tilt'
      ? [{ rotate: t.interpolate({ inputRange: [0, 0.5, 1], outputRange: ['0deg', '-10deg', '0deg'] }) }]
      : kind === 'bounce'
      ? [{ translateY: t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, -3, 0] }) }]
      : kind === 'spin'
      ? [{ rotate: t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }]
      : [];

  const patch = patchFor(name);
  return (
    <View style={[styles.badge, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox="0 0 24 24" style={StyleSheet.absoluteFill} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Path d={PATCHES[patch]} fill={bg} />
        <G transform="translate(0.9 1)">
          <Path d={PATCHES[(patch + 1) % PATCHES.length]} fill={fg} fillOpacity={0.07} />
        </G>
        <Path d={PATCHES[patch]} fill="none" stroke={withAlpha(fg, 0.22)} strokeWidth={0.45} strokeLinecap="round" strokeDasharray="2.4 1.2" />
      </Svg>
      <Animated.View style={{ transform }}>
        <BrandIcon name={name} size={Math.round(size * 0.56)} color={fg} label={label} />
      </Animated.View>
    </View>
  );
}

const styles = createStyles(() => ({
  badge: { alignItems: 'center', justifyContent: 'center' },
}));
