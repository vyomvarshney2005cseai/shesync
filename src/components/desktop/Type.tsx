import React from 'react';
import { Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { Text as SvgText } from 'react-native-svg';
import { Theme, createStyles } from '@/constants/theme';

/** Small uppercase label above a section title. */
export function Eyebrow({ children, color, style }: { children: React.ReactNode; color?: string; style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.eyebrow, color ? { color } : null, style]}>{children}</Text>;
}

/** Serif heading with the right heading level for screen readers. */
export function SerifHeading({
  children,
  level = 2,
  size = 'L',
  color,
  style,
}: {
  children: React.ReactNode;
  level?: 1 | 2 | 3;
  size?: 'XL' | 'L' | 'M' | 'S';
  color?: string;
  style?: StyleProp<TextStyle>;
}) {
  const sized = size === 'XL' ? styles.xl : size === 'L' ? styles.l : size === 'M' ? styles.m : styles.s;
  return (
    <Text role="heading" aria-level={level} style={[styles.serif, sized, color ? { color } : null, style]}>
      {children}
    </Text>
  );
}

/** Big faint serif word behind a section title (decorative). */
export function GhostWord({ children, style }: { children: string; style?: StyleProp<ViewStyle> }) {
  // Drawn as SVG: pure decoration (aria-hidden), so it is not page text
  // that contrast checkers or screen readers should pick up.
  const width = Math.ceil(children.length * GHOST_SIZE * 0.6) + 24;
  return (
    <View pointerEvents="none" aria-hidden style={[styles.ghostWrap, style]}>
      <Svg width={width} height={GHOST_LINE} aria-hidden>
        <SvgText
          x={width / 2}
          y={GHOST_SIZE * 0.92}
          textAnchor="middle"
          fontFamily={Theme.fonts.serif}
          fontSize={GHOST_SIZE}
          fill={Theme.colors.plumInk}
          fillOpacity={0.045}
        >
          {children}
        </SvgText>
      </Svg>
    </View>
  );
}

const GHOST_SIZE = 104;
const GHOST_LINE = 120;

const styles = createStyles(() => ({
  eyebrow: {
    ...Theme.type.eyebrow,
    color: Theme.colors.primary,
    textTransform: 'uppercase',
  },
  serif: { fontFamily: Theme.fonts.serif, color: Theme.colors.plumInk, fontWeight: '600' },
  xl: { ...Theme.type.displayXL, letterSpacing: -0.5 },
  l: { ...Theme.type.displayL, letterSpacing: -0.4 },
  m: { ...Theme.type.displayM },
  s: { ...Theme.type.serifTitle },
  ghostWrap: { position: 'absolute', left: 0, right: 0, top: -64, alignItems: 'center' },
}));
