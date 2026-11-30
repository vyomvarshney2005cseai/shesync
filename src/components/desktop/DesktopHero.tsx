import React from 'react';
import { Text, View } from 'react-native';
import { Theme, createStyles } from '@/constants/theme';
import { useViewportDimensions } from '@/hooks/useBreakpoint';
import { Arch } from './Arch';
import { ART } from './art';
import { ART_LABELS, type ArtName, type ArtTone } from './artNames';
import { Container } from './DesktopPage';
import { anim } from './motion';
import { Eyebrow, SerifHeading } from './Type';

/**
 * The top of every desktop page: eyebrow, serif title, a line of text,
 * optional buttons — and one of our illustrated women in an arch frame
 * (gently floating, with swaying leaves and twinkling sparkles).
 * Web only: imported by *.web.tsx files.
 */
export function DesktopHero({
  eyebrow,
  title,
  subtitle,
  actions,
  extra,
  art = 'tea',
  tone = 'peach',
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  /** Anything under the buttons (chips, trust points). */
  extra?: React.ReactNode;
  art?: ArtName;
  tone?: ArtTone;
}) {
  const { width } = useViewportDimensions();
  const archW = width >= 1280 ? 250 : 210;
  return (
    <View style={styles.band}>
      <Container style={styles.row}>
        <View style={styles.text} {...anim('rise')}>
          <Eyebrow>{eyebrow}</Eyebrow>
          <SerifHeading level={1} size="L">
            {title}
          </SerifHeading>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          {actions ? <View style={styles.actions}>{actions}</View> : null}
          {extra}
        </View>
        <View style={[styles.art, { width: archW + 96 }]}>
          <Arch image={ART[art]} label={ART_LABELS[art]} width={archW} height={Math.round(archW * 1.16)} tone={tone} botanical="left" dots="right" tape={false} />
        </View>
      </Container>
    </View>
  );
}

const styles = createStyles(() => ({
  band: { backgroundColor: Theme.colors.cream, paddingTop: Theme.space.xl, paddingBottom: Theme.space.lg },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: Theme.space.xl },
  text: { flex: 1, gap: Theme.space.xs, paddingBottom: Theme.space.lg },
  subtitle: { ...Theme.type.bodyL, color: Theme.colors.textSecondary, maxWidth: 640 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: Theme.space.sm, marginTop: Theme.space.sm },
  art: { alignItems: 'flex-end', paddingRight: 44 },
}));
