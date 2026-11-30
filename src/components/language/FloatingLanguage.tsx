import React from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createStyles } from '@/constants/theme';
import { LanguageToggle } from './LanguagePicker';

/** EN · हि switch in the top-right corner of the welcome and sign-in screens. */
export function FloatingLanguage({ below }: { below?: boolean }) {
  const insets = useSafeAreaInsets();
  // On the welcome tour the corner holds "Skip", so sit just under it there.
  return (
    <View style={[styles.wrap, { top: insets.top + (below ? 56 : 10) }]} pointerEvents="box-none">
      <LanguageToggle compact />
    </View>
  );
}

const styles = createStyles(() => ({
  wrap: { position: 'absolute', right: 14, zIndex: 50 },
}));
