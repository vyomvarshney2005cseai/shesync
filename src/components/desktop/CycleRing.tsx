import React from 'react';
import { Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Theme, createStyles } from '@/constants/theme';

/** A floating card with a ring showing how far through her cycle she is. */
export function CycleRing({
  day,
  length,
  daysUntil,
  style,
}: {
  day: number | null;
  length: number;
  daysUntil: number | null;
  style?: StyleProp<ViewStyle>;
}) {
  const size = 88;
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const frac = day ? Math.max(0.02, Math.min(1, day / Math.max(1, length))) : 0;
  const label = day ? `Day ${day} of about ${length}` : 'Add your last period';
  return (
    <View style={[styles.card, style]} role="img" accessible accessibilityLabel={`${label}${daysUntil != null ? `. Next period in about ${daysUntil} days` : ''}`}>
      <View style={{ width: size, height: size }}>
        <Svg width={size} height={size} aria-hidden>
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={Theme.colors.backgroundMuted} strokeWidth={stroke} fill="none" />
          {day ? (
            <Circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              stroke={Theme.colors.primary}
              strokeWidth={stroke}
              fill="none"
              strokeLinecap="round"
              strokeDasharray={`${c * frac} ${c}`}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
          ) : null}
        </Svg>
        <View style={styles.center} aria-hidden>
          <Text style={styles.big}>{day ?? '—'}</Text>
          <Text style={styles.small}>{day ? 'day' : ''}</Text>
        </View>
      </View>
      <View style={styles.text} aria-hidden>
        <Text style={styles.title}>{day ? 'Your cycle' : 'Start here'}</Text>
        <Text style={styles.sub}>{daysUntil != null ? `Next period in ~${daysUntil} days` : label}</Text>
      </View>
    </View>
  );
}

const styles = createStyles(() => ({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Theme.space.md,
    backgroundColor: Theme.colors.card,
    borderWidth: 1,
    borderColor: Theme.colors.cardBorder,
    borderRadius: Theme.radius.xl,
    paddingVertical: Theme.space.sm,
    paddingLeft: Theme.space.sm,
    paddingRight: Theme.space.lg,
    ...Theme.shadows.floating,
  },
  center: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  big: { fontFamily: Theme.fonts.serif, fontSize: 28, lineHeight: 32, color: Theme.colors.plumInk, fontWeight: '600' },
  small: { fontSize: 12, lineHeight: 14, color: Theme.colors.textSecondary, fontWeight: '600' },
  text: { gap: 2 },
  title: { fontSize: 16, lineHeight: 22, fontWeight: '700', color: Theme.colors.textPrimary },
  sub: { fontSize: 14, lineHeight: 20, color: Theme.colors.textSecondary },
}));
