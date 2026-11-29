import React from 'react';
import { Image, View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';
import { Theme, createStyles } from '@/constants/theme';
import { ART } from './art';
import { anim } from './motion';
import type { ArtTone as Tone } from './artNames';


/**
 * An illustration in an arch (rounded-top) frame on a soft colour block,
 * with botanical line art, sparkles, washi tape and three colour dots —
 * the desktop website's signature picture frame.
 */
export function Arch({
  image,
  label,
  width = 420,
  height = 520,
  tone = 'pink',
  botanical = 'left',
  sparkles = true,
  tape = true,
  dots = 'right',
  children,
  style,
}: {
  image: ImageSourcePropType;
  label: string;
  width?: number;
  height?: number;
  tone?: Tone;
  botanical?: 'left' | 'right' | false;
  sparkles?: boolean;
  tape?: boolean;
  dots?: 'left' | 'right' | false;
  /** Floating cards over the frame (e.g. the cycle ring). */
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const block = { pink: Theme.colors.archPink, peach: Theme.colors.archPeach, lilac: Theme.colors.archLilac, sage: Theme.colors.archSage }[tone];
  return (
    <View style={[{ width, height }, styles.wrap, style]}>
      <View style={[styles.block, { width, height, borderTopLeftRadius: width / 2, borderTopRightRadius: width / 2, backgroundColor: block }]}>
        <Image
          source={image}
          accessibilityLabel={label}
          role="img"
          resizeMode="cover"
          {...anim('float')}
          style={{ position: 'absolute', bottom: -12, left: 0, width, height: (width * 4) / 3 + 12 }}
        />
      </View>
      {botanical ? (
        <View aria-hidden {...anim('sway')} style={[styles.botanical, botanical === 'left' ? { left: -78 } : { right: -78 }]}>
          <Image source={ART.botanical} resizeMode="contain" style={[styles.fill, botanical === 'right' && { transform: [{ scaleX: -1 }] }]} />
        </View>
      ) : null}
      {sparkles ? (
        <View aria-hidden {...anim('twinkle')} style={styles.sparkles}>
          <Image source={ART.sparkles} resizeMode="contain" style={styles.fill} />
        </View>
      ) : null}
      {tape ? <Image source={ART.tape} aria-hidden resizeMode="contain" style={styles.tape} /> : null}
      {dots ? (
        <View aria-hidden style={[styles.dots, dots === 'right' ? { right: -44 } : { left: -44 }]}>
          <View style={[styles.dot, { backgroundColor: Theme.colors.archPeach }]} />
          <View style={[styles.dot, { backgroundColor: Theme.colors.primary }]} />
          <View style={[styles.dot, { backgroundColor: Theme.colors.plum }]} />
        </View>
      ) : null}
      {children}
    </View>
  );
}

const styles = createStyles(() => ({
  wrap: { position: 'relative' },
  fill: { width: '100%', height: '100%' },
  block: { overflow: 'hidden', borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
  botanical: { position: 'absolute', bottom: 24, width: 150, height: 360 },
  sparkles: { position: 'absolute', top: 18, left: 8, width: 78, height: 65 },
  tape: { position: 'absolute', bottom: 40, left: -18, width: 128, height: 48, transform: [{ rotate: '-14deg' }] },
  dots: { position: 'absolute', top: '52%', gap: 14 },
  dot: { width: 26, height: 26, borderRadius: 13 },
}));
