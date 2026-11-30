import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop, G } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useReduceMotion } from '@/lib/motion';
import { Theme, createStyles, themed } from '@/constants/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface StrainGaugeProps {
  score: number; // 0-100
  level: string;
}

const SIZE = 200;
const STROKE_WIDTH = 14;
const RADIUS = (SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export const StrainGauge: React.FC<StrainGaugeProps> = ({ score, level }) => {
  const progress = useSharedValue(0);
  const reduceMotion = useReduceMotion();

  useEffect(() => {
    // With reduced motion the ring is drawn at its value straight away.
    progress.value = reduceMotion
      ? score / 100
      : withTiming(score / 100, {
          duration: 1400,
          easing: Easing.bezier(0.25, 0.46, 0.45, 0.94),
        });
  }, [score, progress, reduceMotion]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: CIRCUMFERENCE * (1 - progress.value),
  }));

  const getColor = () => {
    if (score >= 75) return Theme.colors.strainHigh;
    if (score >= 50) return Theme.colors.strainAmber;
    return Theme.colors.strainOptimal;
  };

  const getGlow = () => {
    if (score >= 75) return themed('rgba(244, 63, 94, 0.15)');
    if (score >= 50) return themed('rgba(245, 158, 11, 0.15)');
    return themed('rgba(16, 185, 129, 0.15)');
  };

  return (
    <View style={styles.container}>
      <View style={[styles.glowRing, { backgroundColor: getGlow() }]}>
        <View style={styles.gaugeWrap}>
          <Svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
            <Defs>
              <LinearGradient id="strainGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop offset="0%" stopColor={Theme.colors.strainAmber} />
                <Stop offset="100%" stopColor={Theme.colors.strainHigh} />
              </LinearGradient>
            </Defs>
            {/* Background track */}
            <Circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              stroke={Theme.colors.backgroundMuted}
              strokeWidth={STROKE_WIDTH}
              fill="none"
            />
            {/* Animated progress arc */}
            <G transform={`rotate(-90, ${SIZE / 2}, ${SIZE / 2})`}>
              <AnimatedCircle
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={RADIUS}
                stroke="url(#strainGrad)"
                strokeWidth={STROKE_WIDTH}
                fill="none"
                strokeLinecap="round"
                strokeDasharray={`${CIRCUMFERENCE}`}
                strokeDashoffset={CIRCUMFERENCE * (1 - Math.min(100, Math.max(0, score)) / 100)}
                animatedProps={animatedProps}
              />
            </G>
          </Svg>
          {/* Center label overlay */}
          <View style={styles.centerLabel}>
            <Text style={[styles.scoreText, { color: getColor() }]}>{score}%</Text>
            <Text style={styles.levelText}>Today’s tiredness</Text>
            <View style={[styles.levelPill, { backgroundColor: getGlow() }]}>
              <Text style={[styles.levelPillText, { color: getColor() }]}>
                {level.toUpperCase()}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = createStyles(() => ({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  glowRing: {
    width: SIZE + 32,
    height: SIZE + 32,
    borderRadius: (SIZE + 32) / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gaugeWrap: {
    width: SIZE,
    height: SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerLabel: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreText: {
    fontSize: 40,
    fontWeight: '800',
    letterSpacing: -1,
  },
  levelText: {
    fontSize: 14,
    fontWeight: '600',
    color: Theme.colors.textSecondary,
    marginTop: 4,
  },
  levelPill: {
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: Theme.radius.full,
  },
  levelPillText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
}));
