import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Theme, createStyles } from '@/constants/theme';
import { BrandIcon } from '@/components/icons/BrandIcon';
import type { PressState } from '@/components/ds/interaction';
import { reduceMotionNow } from '@/lib/motion';
import { Container, DesktopPage } from './DesktopPage';
import { Eyebrow, SerifHeading } from './Type';
import type { SidebarPageProps } from './DesktopSidebarPage';

export type { SidebarSection, SidebarPageProps } from './DesktopSidebarPage';

const anchor = (id: string) => `section-${id}`;

function scrollToSection(id: string) {
  if (typeof document === 'undefined') return;
  document.getElementById(anchor(id))?.scrollIntoView({ behavior: reduceMotionNow() ? 'auto' : 'smooth', block: 'start' });
}

/**
 * Desktop pages with several sections (Settings, Report, Privacy
 * dashboard): a sticky left sidebar that jumps to each section, and the
 * sections as cards in a two-column grid.
 */
export function DesktopSidebarPage({ eyebrow, title, subtitle, sections, initial, sidebarFooter }: SidebarPageProps) {
  const [active, setActive] = useState(initial ?? sections[0]?.id);
  useEffect(() => {
    if (!initial) return;
    const t = setTimeout(() => scrollToSection(initial), 300);
    return () => clearTimeout(t);
  }, [initial]);

  return (
    <DesktopPage>
      <View style={styles.headBand}>
        <Container style={styles.head}>
          <Eyebrow>{eyebrow}</Eyebrow>
          <SerifHeading level={1} size="L">
            {title}
          </SerifHeading>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </Container>
      </View>
      <Container style={styles.row}>
        <View role="navigation" aria-label={`${title} sections`} style={styles.sidebar}>
          {sections.map((s) => {
            const on = s.id === active;
            return (
              <Pressable
                key={s.id}
                role="link"
                aria-current={on ? 'true' : undefined}
                onPress={() => {
                  setActive(s.id);
                  scrollToSection(s.id);
                }}
                style={styles.navHit}
              >
                {(st: PressState) => (
                  <View style={[styles.navItem, st.hovered && styles.navHover, on && styles.navOn]}>
                    <BrandIcon
                      name={s.icon}
                      size={22}
                      color={on ? Theme.colors.onPrimary : Theme.colors.primaryDark}
                      accent={on ? Theme.colors.onPrimary : Theme.colors.primary}
                    />
                    <Text style={[styles.navText, on && styles.navTextOn]}>{s.label}</Text>
                  </View>
                )}
              </Pressable>
            );
          })}
          {sidebarFooter ? <View style={styles.sidebarFooter}>{sidebarFooter}</View> : null}
        </View>
        <View style={styles.grid}>
          {sections.map((s) => (
            <View key={s.id} nativeID={anchor(s.id)} style={[styles.cell, s.wide && styles.cellWide]}>
              {s.node}
            </View>
          ))}
        </View>
      </Container>
    </DesktopPage>
  );
}

const styles = createStyles(() => ({
  headBand: { backgroundColor: Theme.colors.cream, paddingTop: Theme.space.xxl, paddingBottom: Theme.space.lg },
  head: { gap: Theme.space.xs },
  subtitle: { ...Theme.type.bodyL, color: Theme.colors.textSecondary, maxWidth: 640 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: Theme.space.xl, paddingTop: Theme.space.md },
  sidebar: {
    width: 248,
    gap: Theme.space.xxs,
    padding: Theme.space.sm,
    borderRadius: Theme.radius.xl,
    backgroundColor: Theme.colors.card,
    borderWidth: 1,
    borderColor: Theme.colors.cardBorder,
    ...({ position: 'sticky', top: Theme.space.lg } as object),
  },
  navHit: { borderRadius: Theme.radius.md },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Theme.space.sm,
    minHeight: 48,
    paddingHorizontal: Theme.space.sm,
    borderRadius: Theme.radius.md,
  },
  navHover: { backgroundColor: Theme.colors.blush },
  navOn: { backgroundColor: Theme.colors.primary },
  navText: { ...Theme.type.body, fontWeight: '600', color: Theme.colors.textPrimary },
  navTextOn: { color: Theme.colors.onPrimary },
  sidebarFooter: { borderTopWidth: 1, borderTopColor: Theme.colors.cardBorderLight, marginTop: Theme.space.xs, paddingTop: Theme.space.xs },
  grid: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', gap: Theme.space.lg },
  cell: { width: 'calc(50% - 12px)' as unknown as number, ...({ scrollMarginTop: 24 } as object) },
  cellWide: { width: '100%' },
}));
