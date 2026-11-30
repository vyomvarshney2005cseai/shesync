import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronDown, ChevronUp, ExternalLink, HeartHandshake } from 'lucide-react-native';
import { Theme, createStyles } from '@/constants/theme';
import { CUSTOM_NOTE, type PeriodMyth } from '@/constants/periodMyths';
import { openUrl } from '@/lib/openExternal';
import { Button } from '@/components/ds';

/** The gentle answer to a belief: what doctors know, where the belief may come from, and her choice. */
export function MythAnswer({ myth }: { myth: PeriodMyth }) {
  return (
    <View style={styles.answer}>
      <Text style={styles.label}>WHAT DOCTORS KNOW</Text>
      <Text style={styles.fact}>{myth.fact}</Text>
      <Text style={styles.why}>{myth.why}</Text>
      {myth.origin ? (
        <>
          <Text style={[styles.label, styles.gap]}>WHY PEOPLE MAY BELIEVE IT</Text>
          <Text style={styles.why}>{myth.origin}</Text>
        </>
      ) : null}
      {myth.custom ? (
        <View style={styles.custom}>
          <HeartHandshake size={18} color={Theme.colors.secondaryDark} />
          <Text style={styles.customText}>{CUSTOM_NOTE}</Text>
        </View>
      ) : null}
      <Button
        variant="link"
        title={myth.source.name}
        onPress={() => openUrl(myth.source.url)}
        icon={<ExternalLink size={16} color={Theme.colors.primaryDark} />}
        accessibilityHint="Opens the source in your browser"
        style={styles.source}
      />
    </View>
  );
}

/** One belief in the list; tap to read the gentle answer. */
export function MythItem({ myth, open, onToggle }: { myth: PeriodMyth; open: boolean; onToggle: () => void }) {
  return (
    <View style={[styles.item, open && styles.itemOpen]}>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        aria-expanded={open}
        style={styles.head}
      >
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={styles.heard}>MANY OF US HEARD</Text>
          <Text style={styles.myth}>“{myth.myth}”</Text>
        </View>
        {open ? <ChevronUp size={20} color={Theme.colors.textTertiary} /> : <ChevronDown size={20} color={Theme.colors.textTertiary} />}
      </Pressable>
      {open ? (
        <View style={styles.inset}>
          <MythAnswer myth={myth} />
        </View>
      ) : null}
    </View>
  );
}

const styles = createStyles(() => ({
  item: {
    backgroundColor: Theme.colors.card,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.cardBorder,
    marginBottom: Theme.space.sm,
    overflow: 'hidden',
  },
  itemOpen: { borderColor: Theme.colors.primaryLight },
  head: { flexDirection: 'row', alignItems: 'center', gap: Theme.space.sm, padding: Theme.space.md, minHeight: 56 },
  heard: { fontSize: 12, fontWeight: '800', letterSpacing: 0.6, color: Theme.colors.peachDark },
  myth: { ...Theme.type.body, fontWeight: '700', color: Theme.colors.textPrimary },
  inset: { marginHorizontal: Theme.space.md, marginBottom: Theme.space.md },
  answer: {
    padding: Theme.space.sm,
    borderRadius: Theme.radius.md,
    backgroundColor: Theme.colors.successLight,
    gap: 4,
  },
  label: { fontSize: 12, fontWeight: '800', letterSpacing: 0.6, color: Theme.colors.strainOptimal },
  gap: { marginTop: 8 },
  fact: { ...Theme.type.bodySm, fontWeight: '800', color: Theme.colors.textPrimary },
  why: { ...Theme.type.bodySm, color: Theme.colors.textSecondary },
  custom: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
    marginTop: 8,
    padding: 10,
    borderRadius: Theme.radius.md,
    backgroundColor: Theme.colors.secondaryLight,
  },
  customText: { flex: 1, ...Theme.type.bodySm, color: Theme.colors.textPrimary },
  source: { alignSelf: 'flex-start', paddingHorizontal: 0, marginTop: 4 },
}));
