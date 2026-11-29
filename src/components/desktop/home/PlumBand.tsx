import React from 'react';
import { Text, View } from 'react-native';
import { Theme, createStyles, fixedColor } from '@/constants/theme';
import { BrandIcon, type BrandIconName } from '@/components/icons/BrandIcon';
import { Container } from '../DesktopPage';
import { TornEdge } from '../Shapes';

const PILLARS: { icon: BrandIconName; title: string; body: string }[] = [
  { icon: 'calendar', title: 'Track', body: 'Periods, pain, flow and mood in seconds — even “I don’t remember exactly”.' },
  { icon: 'report', title: 'Understand', body: 'Predictions and patterns from your own dates, not a textbook cycle.' },
  { icon: 'healthCheck', title: 'Prepare', body: 'A doctor-ready report and the questions worth asking at your visit.' },
  { icon: 'lotus', title: 'Feel better', body: 'Breathing, grounding, SOS and calm sounds for the hard days.' },
];

/** The plum band with torn-paper edges: four things Unnmegh does. */
export function PlumBand({ above, below }: { above: string; below: string }) {
  return (
    <View role="region" aria-label="What Unnmegh does">
      <View style={{ backgroundColor: above }}>
        <TornEdge color={Theme.colors.plum} />
      </View>
      <View style={styles.band}>
        <Container style={styles.row}>
          {PILLARS.map((p, i) => (
            <View key={p.title} style={[styles.col, i > 0 && styles.divider]}>
              <BrandIcon name={p.icon} size={44} color={Theme.colors.plumAccent} accent={Theme.colors.plumAccent} />
              <Text role="heading" aria-level={3} style={styles.title}>
                {p.title}
              </Text>
              <Text style={styles.body}>{p.body}</Text>
            </View>
          ))}
        </Container>
      </View>
      <View style={{ backgroundColor: below }}>
        <TornEdge color={Theme.colors.plum} flip />
      </View>
    </View>
  );
}

const styles = createStyles(() => ({
  band: { backgroundColor: Theme.colors.plum, paddingVertical: Theme.space.xl },
  row: { flexDirection: 'row' },
  col: { flex: 1, alignItems: 'center', gap: Theme.space.xs, paddingHorizontal: Theme.space.lg },
  divider: { borderLeftWidth: 1, borderLeftColor: fixedColor('rgba(252,239,245,0.28)') },
  title: { ...Theme.type.eyebrow, fontSize: 15, lineHeight: 20, color: Theme.colors.plumAccent, textTransform: 'uppercase', marginTop: Theme.space.xs },
  body: { ...Theme.type.body, color: Theme.colors.onPlum, textAlign: 'center', maxWidth: 240 },
}));
