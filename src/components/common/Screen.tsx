import React from 'react';
import { ScrollView, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AdaptiveBackground } from '@/components/common/AdaptiveBackground';
import { createStyles } from '@/constants/theme';
import { contentWidthFor, useBreakpoint } from '@/hooks/useBreakpoint';
import { DesktopFooterSlot } from '@/components/desktop/DesktopFooterSlot';

interface ScreenProps {
  children: React.ReactNode;
  /** Extra content rendered outside the scroll view (floating buttons, modals). */
  overlay?: React.ReactNode;
  contentStyle?: ViewStyle;
  scroll?: boolean;
}

/** Standard page shell for the wellness dashboards: background, safe area and centred column. */
export function Screen({ children, overlay, contentStyle, scroll = true }: ScreenProps) {
  const bp = useBreakpoint();
  // Tablets and desktops get a wider column (phones: 520, unchanged).
  const body = <View style={[styles.column, bp !== 'mobile' && { maxWidth: contentWidthFor(bp) }, bp === 'desktop' && styles.desktopColumn, contentStyle]}>{children}</View>;
  return (
    <AdaptiveBackground>
      <SafeAreaView style={styles.safe} edges={['top']}>
        {scroll ? (
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={[styles.scrollContent, bp === 'desktop' && styles.desktopScroll]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {body}
            {/* Desktop website: the site footer at the end of the page. */}
            {bp === 'desktop' ? <View style={styles.footerGap} /> : null}
            <DesktopFooterSlot />
          </ScrollView>
        ) : (
          body
        )}
        {overlay}
      </SafeAreaView>
    </AdaptiveBackground>
  );
}

const styles = createStyles(() => ({
  safe: { flex: 1, backgroundColor: 'transparent' },
  scroll: { flex: 1, width: '100%' },
  scrollContent: { flexGrow: 1, paddingBottom: 48 },
  column: { width: '100%', maxWidth: 520, alignSelf: 'center', paddingHorizontal: 16 },
  desktopColumn: { paddingTop: 24 },
  desktopScroll: { paddingBottom: 0 },
  footerGap: { flexGrow: 1, minHeight: 96 },
}));
