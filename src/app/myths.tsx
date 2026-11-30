import React, { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { HeartHandshake } from 'lucide-react-native';
import { Screen } from '@/components/common/Screen';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { Card, Chip } from '@/components/ds';
import { MythItem } from '@/components/learn/MythItem';
import { Theme, createStyles } from '@/constants/theme';
import { MYTH_PROMISE, MYTH_TOPICS, mythForDate, mythsByTopic, type MythTopic } from '@/constants/periodMyths';

/** Period myths, gently answered: what families believe, what doctors know, and her choice. */
export default function MythsScreen() {
  const [topic, setTopic] = useState<MythTopic | 'all'>('all');
  const [open, setOpen] = useState<string | null>(() => mythForDate().id);
  const myths = useMemo(() => {
    const list = mythsByTopic(topic);
    // Today's myth first, so it matches the card on Home.
    const today = mythForDate().id;
    return [...list.filter((m) => m.id === today), ...list.filter((m) => m.id !== today)];
  }, [topic]);

  return (
    <Screen>
      <ScreenHeader title="Myths, gently answered" subtitle="What many of us grew up hearing — and what doctors know today" badge="Learn" />

      <Card tone="lilac" style={styles.promise}>
        <View style={styles.promiseRow}>
          <HeartHandshake size={22} color={Theme.colors.secondaryDark} />
          <Text style={styles.promiseText}>{MYTH_PROMISE}</Text>
        </View>
      </Card>

      <View style={styles.chips} accessibilityLabel="Topics">
        {MYTH_TOPICS.map((t) => (
          <Chip
            key={t.id}
            label={`${t.label} · ${mythsByTopic(t.id).length}`}
            selected={topic === t.id}
            onPress={() => setTopic(t.id)}
            small
          />
        ))}
      </View>

      {myths.map((m) => (
        <MythItem key={m.id} myth={m} open={open === m.id} onToggle={() => setOpen(open === m.id ? null : m.id)} />
      ))}

      <Text style={styles.foot}>
        Facts from the NHS, WHO and UNICEF India. Something your family says that isn’t here? Ask YourGoGirl.
      </Text>
    </Screen>
  );
}

const styles = createStyles(() => ({
  promise: { marginBottom: Theme.space.md },
  promiseRow: { flexDirection: 'row', gap: Theme.space.sm, alignItems: 'flex-start' },
  promiseText: { flex: 1, ...Theme.type.bodySm, color: Theme.colors.textPrimary },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: Theme.space.md },
  foot: { ...Theme.type.caption, color: Theme.colors.textTertiary, textAlign: 'center', marginTop: Theme.space.sm },
}));
