import React from 'react';
import { Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { Theme, createStyles } from '@/constants/theme';
import { Button } from '@/components/ds';
import { useViewportDimensions } from '@/hooks/useBreakpoint';
import { Arch } from '../Arch';
import { ART } from '../art';
import { Container } from '../DesktopPage';
import { Eyebrow, GhostWord, SerifHeading } from '../Type';
import type { useHomeData } from './homeData';

type Data = ReturnType<typeof useHomeData>;

function Bar({ label, value, total, color }: { label: string; value: number; total: number; color: string }) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <View
      style={styles.barBlock}
      accessible
      role="progressbar"
      accessibilityLabel={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      aria-valuetext={`${value} of ${total}`}
    >
      <View style={styles.barHead}>
        <Text style={styles.barLabel}>{label}</Text>
        <Text style={styles.barValue}>
          {value} of {total}
        </Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${Math.max(pct, 3)}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

/** "Personalise Unnmegh": setup, health check and this week's check-ins as progress bars. */
export function Personalise({ d }: { d: Data }) {
  const { width } = useViewportDimensions();
  const archW = width >= 1280 ? 380 : 330;
  const finished = d.setupDone >= d.setupTotal;
  return (
    <View style={styles.band} role="region" aria-label="Personalise Unnmegh">
      <Container style={styles.row}>
        <View style={styles.text}>
          <GhostWord style={styles.ghost}>Yours</GhostWord>
          <Eyebrow>Make it yours</Eyebrow>
          <SerifHeading>Personalise Unnmegh</SerifHeading>
          <Text style={styles.body}>
            Every answer makes predictions, workouts and YourGoGirl’s replies fit you better. Skip anything — sensible defaults fill the gaps,
            and nothing here is ever shared without you choosing to.
          </Text>
          <View style={styles.bars}>
            <Bar label="Setup steps" value={d.setupDone} total={d.setupTotal} color={Theme.colors.sageTeal} />
            <Bar label="Health safety check" value={d.healthAnswered} total={d.healthTotal} color={Theme.colors.primary} />
            <Bar label="Check-ins this week" value={d.checkInDays} total={7} color={Theme.colors.plum} />
          </View>
          <View style={styles.ctas}>
            {finished ? (
              <Button title="Review your health check" variant="secondary" onPress={() => router.push('/health-check' as Href)} />
            ) : (
              <Button title="Continue setup" onPress={() => router.push(d.setupHref)} />
            )}
            <Button title="Settings & reminders" variant="tertiary" onPress={() => router.push('/settings' as Href)} />
          </View>
        </View>
        <View style={[styles.art, { width: archW + 110 }]}>
          <Arch
            image={ART.phone}
            label="Illustration: a young woman showing her cycle on her phone"
            width={archW}
            height={Math.round(archW * 1.24)}
            tone="lilac"
            botanical="left"
            dots="right"
            tape={false}
          />
        </View>
      </Container>
    </View>
  );
}

const styles = createStyles(() => ({
  band: { backgroundColor: Theme.colors.cream, paddingTop: Theme.space.xxxl, paddingBottom: Theme.space.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: Theme.space.xxxl },
  text: { flex: 1, gap: Theme.space.md, position: 'relative' },
  ghost: { top: -96, left: -20, right: undefined, alignItems: 'flex-start' },
  body: { ...Theme.type.bodyL, color: Theme.colors.textSecondary, maxWidth: 560 },
  bars: { gap: Theme.space.md, marginTop: Theme.space.xs, maxWidth: 560 },
  barBlock: { gap: 6 },
  barHead: { flexDirection: 'row', justifyContent: 'space-between' },
  barLabel: { ...Theme.type.label, color: Theme.colors.textPrimary },
  barValue: { ...Theme.type.bodySm, color: Theme.colors.textSecondary },
  track: { height: 14, borderRadius: 7, backgroundColor: Theme.colors.backgroundMuted, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 7 },
  ctas: { flexDirection: 'row', gap: Theme.space.sm, marginTop: Theme.space.sm, flexWrap: 'wrap' },
  art: { alignItems: 'flex-end', paddingRight: 44 },
}));
