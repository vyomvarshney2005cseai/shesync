import React from 'react';
import { ScrollView, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AdaptiveBackground } from '@/components/common/AdaptiveBackground';
import { createStyles } from '@/constants/theme';
import { contentWidthFor, useBreakpoint } from '@/hooks/useBreakpoint';
import { DesktopFooterSlot } from '@/components/desktop/DesktopFooterSlot';

interface ScreenProps {
  children: React.ReactNode;
  /**
   * Desktop website: 'columns' (default) puts the page's sections in two
   * columns under a full-width header; 'narrow' keeps one centred column
   * (game boards, the workout player).
   */
  desktop?: 'columns' | 'narrow';
  /** Extra content rendered outside the scroll view (floating buttons, modals). */
  overlay?: React.ReactNode;
  contentStyle?: ViewStyle;
  scroll?: boolean;
}

/** Standard page shell for the wellness dashboards: background, safe area and centred column. */
export function Screen({ children, overlay, contentStyle, scroll = true, desktop = 'columns' }: ScreenProps) {
  const bp = useBreakpoint();
  // Tablets and desktops get a wider column (phones: 520, unchanged).
  const wide = bp === 'desktop' && desktop === 'columns';
  const body = wide ? (
    <View style={[styles.column, styles.wideColumn, contentStyle]}>
      <DesktopColumns>{children}</DesktopColumns>
    </View>
  ) : (
    <View style={[styles.column, bp !== 'mobile' && { maxWidth: contentWidthFor(bp) }, bp === 'desktop' && styles.desktopColumn, contentStyle]}>{children}</View>
  );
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

type Marked = { isScreenHeader?: boolean; isSectionStart?: boolean };
const mark = (c: React.ReactNode): Marked => (React.isValidElement(c) && typeof c.type !== 'string' ? (c.type as unknown as Marked) : {});

/** The page's children, with fragments opened up (sections often sit in <>…</>). */
function flatten(children: React.ReactNode): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  React.Children.forEach(children, (c) => {
    if (React.isValidElement(c) && c.type === React.Fragment) out.push(...flatten((c.props as { children?: React.ReactNode }).children));
    else if (c !== null && c !== undefined && c !== false && c !== '') out.push(c);
  });
  return out;
}

/**
 * Desktop: the header (and anything before it) across the top, then the
 * page's sections — each heading kept with what follows it — flowing
 * through two columns. A page without headings flows card by card.
 */
function DesktopColumns({ children }: { children: React.ReactNode }) {
  const items = flatten(children);
  const h = items.findIndex((c) => mark(c).isScreenHeader);
  const head = items.slice(0, h + 1);
  const rest = items.slice(h + 1);
  const groups: React.ReactNode[][] = [];
  let cur: React.ReactNode[] = [];
  rest.forEach((c) => {
    if (mark(c).isSectionStart && cur.length) {
      groups.push(cur);
      cur = [];
    }
    cur.push(c);
  });
  if (cur.length) groups.push(cur);
  const units = groups.length > 1 ? groups : rest.map((c) => [c]);
  return (
    <>
      {React.Children.toArray(head)}
      <View style={styles.flow}>
        {units.map((u, i) => (
          <View key={i} style={styles.unit}>
            {React.Children.toArray(u)}
          </View>
        ))}
      </View>
    </>
  );
}

const styles = createStyles(() => ({
  wideColumn: { maxWidth: 1200, paddingHorizontal: 32 },
  // CSS multi-column (web only): sections flow top to bottom, then into the second column.
  flow: { ...({ display: 'block', columnCount: 2, columnGap: 32 } as object) },
  unit: { ...({ breakInside: 'avoid', paddingBottom: 12 } as object) },
  safe: { flex: 1, backgroundColor: 'transparent' },
  scroll: { flex: 1, width: '100%' },
  scrollContent: { flexGrow: 1, paddingBottom: 48 },
  column: { width: '100%', maxWidth: 520, alignSelf: 'center', paddingHorizontal: 16 },
  desktopColumn: { paddingTop: 24 },
  desktopScroll: { paddingBottom: 0 },
  footerGap: { flexGrow: 1, minHeight: 96 },
}));
