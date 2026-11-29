import React from 'react';
import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { Theme, createStyles } from '@/constants/theme';
import { DesktopFooter } from './DesktopFooter';
import { useDesktopFonts } from './fonts';

/** Scrolling desktop page on the cream background, with the footer at the end. */
export function DesktopPage({ children, footer = true }: { children: React.ReactNode; footer?: boolean }) {
  useDesktopFonts();
  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} role="main">
      {children}
      {footer ? <DesktopFooter /> : null}
    </ScrollView>
  );
}

/** The 1200px centred column on a 12-column grid (24px gutters). */
export function Container({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.container, style]}>{children}</View>;
}

const styles = createStyles(() => ({
  page: { flex: 1, backgroundColor: Theme.colors.cream },
  content: { flexGrow: 1 },
  container: { width: '100%', maxWidth: 1200, alignSelf: 'center', paddingHorizontal: Theme.space.xl },
}));
