import React from 'react';
import { Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { Check } from 'lucide-react-native';
import { Theme, createStyles } from '@/constants/theme';
import { Button } from '@/components/ds';
import { DownloadApk } from '@/components/common/DownloadApkButton';
import { BrandIcon } from '@/components/icons/BrandIcon';
import { useViewportDimensions } from '@/hooks/useBreakpoint';
import { Arch } from '../Arch';
import { ART } from '../art';
import { Container } from '../DesktopPage';
import { CurveBottom } from '../Shapes';
import { CycleRing } from '../CycleRing';
import { Eyebrow, SerifHeading } from '../Type';
import type { useHomeData } from './homeData';

type Data = ReturnType<typeof useHomeData>;

export function Hero({ d }: { d: Data }) {
  const { width } = useViewportDimensions();
  const archW = width >= 1280 ? 420 : 360;
  const archH = Math.round(archW * 1.24);
  const heading = d.firstName ? `${d.greeting},\n${d.firstName}` : d.greeting;
  const tagline = d.isSynced ? 'your cycle, understood.' : 'let’s set up Unnmegh.';
  return (
    <View style={styles.band}>
      <Container style={styles.row}>
        <View style={styles.text}>
          <Eyebrow>{d.hasCycle ? `Day ${d.day} · ${d.phaseName}` : 'Periods · mood · wellbeing'}</Eyebrow>
          <SerifHeading level={1} size="XL" style={styles.h1}>
            {heading}
          </SerifHeading>
          <View style={styles.highlightWrap}>
            <Text style={styles.highlight}>{tagline}</Text>
          </View>
          <Text style={styles.lead}>{d.phaseCopy}</Text>
          <View style={styles.ctas}>
            {d.isSynced ? (
              <Button
                size="lg"
                title="10-second check-in"
                onPress={() => router.push('/check-in' as Href)}
                icon={<BrandIcon name="checkIn" size={22} color={Theme.colors.onPrimary} accent={Theme.colors.onPrimary} />}
              />
            ) : (
              <Button
                size="lg"
                title="Start setup"
                onPress={() => router.push(d.setupHref)}
                icon={<BrandIcon name="sparkle" size={22} color={Theme.colors.onPrimary} accent={Theme.colors.onPrimary} />}
              />
            )}
            <Button
              size="lg"
              variant="secondary"
              title="Ask YourGoGirl"
              onPress={() => router.push('/your-go-girl' as Href)}
              icon={<BrandIcon name="chat" size={22} color={Theme.colors.primaryDark} accent={Theme.colors.primary} />}
            />
            <DownloadApk variant="button" style={styles.apkBtn} testID="hero-download-apk" />
          </View>
          <View style={styles.trust}>
            {['Private by design', 'No ads or trackers', 'Works offline'].map((t) => (
              <View key={t} style={styles.trustItem}>
                <Check size={18} color={Theme.colors.sageTeal} />
                <Text style={styles.trustText}>{t}</Text>
              </View>
            ))}
          </View>
        </View>
        <View style={[styles.art, { width: archW + 120 }]}>
          <Arch image={ART.journal} label="Illustration: a smiling young woman holding her cycle journal" width={archW} height={archH}>
            <CycleRing day={d.day} length={d.length} daysUntil={d.daysUntil} style={styles.ring} />
          </Arch>
        </View>
      </Container>
      <View style={{ backgroundColor: Theme.colors.card }}>
        <CurveBottom color={Theme.colors.cream} />
      </View>
    </View>
  );
}

const styles = createStyles(() => ({
  band: { backgroundColor: Theme.colors.cream },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Theme.space.xxl, paddingTop: Theme.space.xxxl, paddingBottom: Theme.space.lg },
  text: { flex: 1, maxWidth: 600, gap: Theme.space.md },
  h1: { marginTop: Theme.space.xs },
  highlightWrap: { alignSelf: 'flex-start', backgroundColor: Theme.colors.primary, paddingHorizontal: Theme.space.sm, paddingVertical: 2, transform: [{ rotate: '-1.2deg' }] },
  highlight: { fontFamily: Theme.fonts.serifItalic, fontSize: 30, lineHeight: 40, color: Theme.colors.onPrimary, fontWeight: '600' },
  lead: { ...Theme.type.bodyL, color: Theme.colors.textSecondary, maxWidth: 520, marginTop: Theme.space.xs },
  ctas: { flexDirection: 'row', flexWrap: 'wrap', gap: Theme.space.sm, marginTop: Theme.space.sm },
  apkBtn: { minHeight: 52 },
  trust: { flexDirection: 'row', flexWrap: 'wrap', gap: Theme.space.lg, marginTop: Theme.space.sm },
  trustItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  trustText: { ...Theme.type.bodySm, color: Theme.colors.textSecondary, fontWeight: '600' },
  art: { alignItems: 'flex-end', paddingRight: 44 },
  ring: { position: 'absolute', left: -70, bottom: -24 },
}));
