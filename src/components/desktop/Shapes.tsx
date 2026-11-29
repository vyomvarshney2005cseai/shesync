import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

/** A wide, soft curve that ends a section (the colour is the section above). */
export function CurveBottom({ color, height = 90, style }: { color: string; height?: number; style?: StyleProp<ViewStyle> }) {
  return (
    <View pointerEvents="none" aria-hidden style={[{ width: '100%', height }, style]}>
      <Svg width="100%" height={height} viewBox="0 0 1440 90" preserveAspectRatio="none">
        <Path d="M0,0 L1440,0 L1440,22 C1180,96 260,96 0,22 Z" fill={color} />
      </Svg>
    </View>
  );
}

/** A torn-paper edge for the plum band (top or bottom). */
export function TornEdge({ color, flip = false, height = 28 }: { color: string; flip?: boolean; height?: number }) {
  const d =
    'M0,28 L0,14 L40,18 L72,8 L118,16 L160,6 L204,15 L250,9 L296,18 L338,7 L382,15 L430,10 L474,19 L520,8 L566,16 ' +
    'L612,6 L656,15 L702,9 L748,18 L792,8 L838,16 L884,7 L930,17 L976,9 L1022,18 L1066,8 L1112,15 L1158,6 L1204,16 ' +
    'L1250,9 L1296,18 L1340,8 L1390,15 L1440,10 L1440,28 Z';
  return (
    <View pointerEvents="none" aria-hidden style={{ width: '100%', height, transform: flip ? [{ scaleY: -1 }] : undefined }}>
      <Svg width="100%" height={height} viewBox="0 0 1440 28" preserveAspectRatio="none">
        <Path d={d} fill={color} />
      </Svg>
    </View>
  );
}
