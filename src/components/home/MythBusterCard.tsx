import React, { useState } from 'react';
import { View, Text, Share, Platform } from 'react-native';
import { router, type Href } from 'expo-router';
import { Share2, ArrowRight } from 'lucide-react-native';
import { Theme, createStyles } from '@/constants/theme';
import { PERIOD_MYTHS, mythForDate } from '@/constants/periodMyths';
import { MythAnswer } from '@/components/learn/MythItem';
import { pauseAppLock } from '@/lib/appLock';
import { Button, Card, IconBadge } from '@/components/ds';

/** One belief a day, answered gently: what doctors know, where it may come from, and her choice. */
export function MythBusterCard() {
  const [myth] = useState(() => mythForDate());
  const [revealed, setRevealed] = useState(false);

  const share = async () => {
    const message = `Many of us heard: ${myth.myth}\nWhat doctors know: ${myth.fact} ${myth.why}\n\nSource: ${myth.source.name} — via Unnmegh`;
    try {
      if (Platform.OS === 'web' && typeof navigator !== 'undefined' && 'share' in navigator) {
        await (navigator as Navigator).share({ text: message });
      } else if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(message);
      } else {
        pauseAppLock(); // the share sheet is not "leaving" Unnmegh
        await Share.share({ message });
      }
    } catch {
      // Cancelled or not supported — nothing to do.
    }
  };

  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <IconBadge name="sparkle" tone="peach" size={40} />
        <View style={{ flex: 1 }}>
          <Text style={styles.badgeText}>MANY OF US GREW UP HEARING</Text>
          <Text style={styles.today}>Today’s belief, gently answered</Text>
        </View>
      </View>

      <Text style={styles.myth}>“{myth.myth}”</Text>

      {revealed ? (
        <View style={styles.revealed}>
          <MythAnswer myth={myth} />
          <View style={styles.footer}>
            <Button
              variant="secondary"
              size="sm"
              title={`All ${PERIOD_MYTHS.length} beliefs`}
              onPress={() => router.push('/myths' as Href)}
              icon={<ArrowRight size={16} color={Theme.colors.textPrimary} />}
            />
            <Button
              variant="secondary"
              size="sm"
              title="Share"
              onPress={share}
              accessibilityLabel="Share this fact"
              icon={<Share2 size={16} color={Theme.colors.textPrimary} />}
            />
          </View>
        </View>
      ) : (
        <Button variant="secondary" title="What doctors know" onPress={() => setRevealed(true)} style={styles.revealBtn} />
      )}
    </Card>
  );
}

const styles = createStyles(() => ({
  card: { marginHorizontal: Theme.space.md, marginTop: Theme.space.lg },
  head: { flexDirection: 'row', alignItems: 'center', gap: Theme.space.sm, marginBottom: Theme.space.sm },
  badgeText: { ...Theme.type.caption, fontWeight: '800', color: Theme.colors.peachDark, letterSpacing: 0.6 },
  today: { ...Theme.type.bodySm, fontWeight: '600', color: Theme.colors.textSecondary },
  myth: { ...Theme.type.body, fontWeight: '700', color: Theme.colors.textPrimary },
  revealBtn: { marginTop: Theme.space.sm, alignSelf: 'flex-start' },
  revealed: { marginTop: Theme.space.sm, gap: Theme.space.sm },
  footer: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: Theme.space.xs },
}));
