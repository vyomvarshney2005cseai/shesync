import React from 'react';
import { Image, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { Check } from 'lucide-react-native';
import { Theme, createStyles } from '@/constants/theme';
import { Button } from '@/components/ds';
import { ROUTES } from '@/lib/routes';
import { ART } from '../art';
import { ART_LABELS } from '../artNames';
import { Container } from '../DesktopPage';
import { anim } from '../motion';
import { Eyebrow, SerifHeading } from '../Type';

const POINTS = ['Stays on this device unless you choose a backup', 'No ads, no selling, no tracking SDKs', 'Delete everything any time'];

/** "Your privacy comes first" — right under the hero, so it is the first thing she reads. */
export function PrivacyStrip() {
  return (
    <View style={styles.band} role="region" aria-label="Your privacy">
      <Container>
        <View style={styles.card}>
          <View style={styles.portrait} {...anim('float')}>
            <Image source={ART.shield} accessibilityLabel={ART_LABELS.shield} role="img" resizeMode="cover" style={styles.portraitImg} />
          </View>
          <View style={styles.text}>
            <Eyebrow color={Theme.colors.primaryDark}>Your privacy comes first</Eyebrow>
            <SerifHeading level={2} size="M">
              Your body, your data.
            </SerifHeading>
            <View style={styles.points}>
              {POINTS.map((p) => (
                <View key={p} style={styles.point}>
                  <View style={styles.tick}>
                    <Check size={14} color={Theme.colors.onPrimary} />
                  </View>
                  <Text style={styles.pointText}>{p}</Text>
                </View>
              ))}
            </View>
          </View>
          <View style={styles.ctas}>
            <Button title="Read our privacy promise" onPress={() => router.push(ROUTES.privacy)} />
            <Button variant="secondary" title="See what’s stored" onPress={() => router.push('/privacy-dashboard' as Href)} />
          </View>
        </View>
      </Container>
    </View>
  );
}

const styles = createStyles(() => ({
  band: { backgroundColor: Theme.colors.card, paddingTop: Theme.space.md, paddingBottom: Theme.space.xl },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Theme.space.xl,
    padding: Theme.space.lg,
    borderRadius: 40,
    backgroundColor: Theme.colors.archLilac,
  },
  portrait: { width: 150, height: 150, borderRadius: 75, overflow: 'hidden', backgroundColor: Theme.colors.card, borderWidth: 4, borderColor: Theme.colors.card },
  portraitImg: { position: 'absolute', left: -20, top: -6, width: 190, height: 253 },
  text: { flex: 1, gap: Theme.space.xxs },
  points: { gap: 6, marginTop: Theme.space.xs },
  point: { flexDirection: 'row', alignItems: 'center', gap: Theme.space.xs },
  tick: { width: 22, height: 22, borderRadius: 11, backgroundColor: Theme.colors.primary, alignItems: 'center', justifyContent: 'center' },
  pointText: { ...Theme.type.body, color: Theme.colors.textPrimary },
  ctas: { gap: Theme.space.sm, alignItems: 'stretch' },
}));
