import React from 'react';
import { Text, View } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { Theme, createStyles } from '@/constants/theme';
import { Button } from '@/components/ds';
import { PAGE_ART } from '@/components/art/PageArt';
import { useViewportDimensions } from '@/hooks/useBreakpoint';
import { Arch } from './Arch';
import { ART } from './art';
import { ART_LABELS } from './artNames';
import { anim } from './motion';
import { Eyebrow, SerifHeading } from './Type';
import type { ScreenHeroProps } from './DesktopScreenHero';

export type { ScreenHeroProps } from './DesktopScreenHero';

/**
 * Desktop header for every page built on <Screen>: back button, eyebrow,
 * serif title, subtitle — and the page's illustrated woman in an arch.
 */
export function DesktopScreenHero({ title, subtitle, badge, right, onBack, pathname }: ScreenHeroProps) {
  const { width } = useViewportDimensions();
  const key = Object.keys(PAGE_ART).find((k) => k !== '/' && (pathname === k || pathname.startsWith(`${k}/`)));
  const spec = key ? PAGE_ART[key] : undefined;
  const archW = width >= 1280 ? 210 : 180;
  return (
    <View style={styles.row}>
      <View style={styles.text} {...anim('rise')}>
        <Button
          variant="secondary"
          size="sm"
          iconOnly
          onPress={onBack}
          accessibilityLabel="Go back"
          icon={<ChevronLeft size={22} color={Theme.colors.textPrimary} />}
          style={styles.back}
        />
        <Eyebrow>{badge ?? spec?.eyebrow ?? 'Unnmegh'}</Eyebrow>
        <SerifHeading level={1} size="L">
          {title}
        </SerifHeading>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        {spec ? <Text style={styles.line}>{spec.line}</Text> : null}
        {right ? <View style={styles.right}>{right}</View> : null}
      </View>
      {spec ? (
        <View style={[styles.art, { width: archW + 90 }]}>
          <Arch image={ART[spec.art]} label={ART_LABELS[spec.art]} width={archW} height={Math.round(archW * 1.12)} tone={spec.tone} botanical="left" dots="right" tape={false} />
        </View>
      ) : null}
    </View>
  );
}

const styles = createStyles(() => ({
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: Theme.space.xl, paddingTop: Theme.space.lg, paddingBottom: Theme.space.xl },
  text: { flex: 1, gap: Theme.space.xs, paddingBottom: Theme.space.md },
  back: { borderRadius: Theme.radius.full, borderColor: Theme.colors.cardBorder, alignSelf: 'flex-start', marginBottom: Theme.space.sm },
  subtitle: { ...Theme.type.bodyL, color: Theme.colors.textSecondary, maxWidth: 640 },
  line: { ...Theme.type.body, color: Theme.colors.primaryDark, fontWeight: '600' },
  right: { alignSelf: 'flex-start', marginTop: Theme.space.xs },
  art: { alignItems: 'flex-end', paddingRight: 40 },
}));
