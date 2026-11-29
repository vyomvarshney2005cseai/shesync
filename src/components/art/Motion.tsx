import React, { useEffect, useState } from 'react';
import { Animated, Easing, Platform, type StyleProp, type ViewStyle } from 'react-native';
import { useReduceMotion } from '@/lib/motion';

/** A value that eases 0 → 1 → 0 for ever (never runs with reduce motion). */
function useLoop(halfMs: number, on: boolean, delay = 0) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!on) {
      v.setValue(0);
      return;
    }
    const native = Platform.OS !== 'web';
    const ease = Easing.inOut(Easing.sin);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: halfMs, easing: ease, useNativeDriver: native }),
        Animated.timing(v, { toValue: 0, duration: halfMs, easing: ease, useNativeDriver: native }),
      ])
    );
    const t = setTimeout(() => loop.start(), delay);
    return () => {
      clearTimeout(t);
      loop.stop();
    };
  }, [on, halfMs, delay, v]);
  return v;
}

type Props = { children: React.ReactNode; style?: StyleProp<ViewStyle> };

/** Gently floats up and down (the illustrated women). */
export function Float({ children, style, distance = 6 }: Props & { distance?: number }) {
  const v = useLoop(3000, !useReduceMotion());
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [0, -distance] });
  return <Animated.View style={[style, { transform: [{ translateY }] }]}>{children}</Animated.View>;
}

/** Softly twinkles (sparkles). */
export function Twinkle({ children, style, delay = 0 }: Props & { delay?: number }) {
  const v = useLoop(1300, !useReduceMotion(), delay);
  const opacity = v.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] });
  const scale = v.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.08] });
  return <Animated.View style={[style, { opacity, transform: [{ scale }] }]}>{children}</Animated.View>;
}
