import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Theme, createStyles } from '@/constants/theme';

/**
 * Tablet layout: the phone's cards in two columns (alternating, so the
 * columns stay balanced). With `columns={1}` it is just a plain stack.
 */
export function TwoColumn({ children, columns = 2, style }: { children: React.ReactNode; columns?: 1 | 2; style?: StyleProp<ViewStyle> }) {
  const items = React.Children.toArray(children).filter(Boolean);
  // One column (phones): the children exactly as they were, no wrapper.
  if (columns === 1) return style ? <View style={style}>{items}</View> : <>{items}</>;
  const left = items.filter((_, i) => i % 2 === 0);
  const right = items.filter((_, i) => i % 2 === 1);
  return (
    <View style={[styles.row, style]}>
      <View style={styles.col}>{left}</View>
      <View style={styles.col}>{right}</View>
    </View>
  );
}

const styles = createStyles(() => ({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: Theme.space.md },
  col: { flex: 1, minWidth: 0 },
}));
