import React, { useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { Check, ChevronDown, ChevronUp, Clock, ExternalLink } from 'lucide-react-native';
import { Theme, createStyles, fixedColor } from '@/constants/theme';
import { PACKET_CHECKS, PAD_GUIDE_NOTE, PAD_HOURS, PAD_HOURS_BADGE, PAD_SHOPS, RECOMMENDED_PADS } from '@/constants/padGuide';
import type { PressState } from '@/components/ds/interaction';
import { openUrl } from '@/lib/openExternal';

const WEB = Platform.OS === 'web';

/** A shop link: a real link on the website, the phone's browser/app in the app. */
function BuyLink({ label, url, a11y }: { label: string; url: string; a11y: string }) {
  const linkProps = WEB ? ({ href: url, hrefAttrs: { target: '_blank', rel: 'noopener noreferrer' } } as object) : {};
  return (
    <Pressable {...linkProps} onPress={WEB ? undefined : () => void openUrl(url)} accessibilityRole="link" accessibilityLabel={a11y} style={styles.buyHit}>
      {(p: PressState) => (
        <View style={[styles.buy, (p.hovered || p.pressed) && styles.buyOn]}>
          <Text style={styles.buyText}>{label}</Text>
          <ExternalLink size={13} color={Theme.colors.primaryDark} />
        </View>
      )}
    </Pressable>
  );
}

/** "Change your pad every 4–6 hours" — its own card, so no one misses it. */
export function PadHoursCard() {
  return (
    <View style={styles.hours}>
      <View style={styles.hoursHead}>
        <View style={styles.clock}>
          <Clock size={22} color={fixedColor('#FFFFFF')} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.hoursEyebrow}>IDEAL TIME FOR ONE PAD</Text>
          <Text style={styles.hoursBig}>{PAD_HOURS.ideal}</Text>
        </View>
      </View>
      <Text style={styles.hoursTitle}>{PAD_HOURS.title}</Text>
      {PAD_HOURS.points.map((p) => (
        <View key={p} style={styles.row}>
          <Text style={styles.bullet}>•</Text>
          <Text style={styles.text}>{p}</Text>
        </View>
      ))}
    </View>
  );
}

/** Pads we recommend, with why. */
export function RecommendedPads() {
  return (
    <View style={styles.picks}>
      {RECOMMENDED_PADS.map((p) => (
        <View key={p.id} style={styles.pick}>
          <Text style={styles.pickName}>{p.name}</Text>
          <Text style={styles.pickKind}>{p.kind}</Text>
          <View style={styles.badge}>
            <Clock size={14} color={Theme.colors.primaryDark} />
            <Text style={styles.badgeText}>{PAD_HOURS_BADGE}</Text>
          </View>
          {p.points.map((x) => (
            <View key={x} style={styles.row}>
              <Check size={16} color={Theme.colors.primary} style={{ marginTop: 3 }} />
              <Text style={styles.text}>{x}</Text>
            </View>
          ))}
          <Text style={styles.goodFor}>
            <Text style={styles.goodForLabel}>Good for: </Text>
            {p.goodFor}
          </Text>
          <Text style={styles.buyLabel}>{`Buy ${p.name}`}</Text>
          <View style={styles.buys}>
            {p.site ? <BuyLink label={p.site.name} url={p.site.url} a11y={`${p.name} on ${p.site.name}`} /> : null}
            {PAD_SHOPS.map((shop) => (
              <BuyLink key={shop.id} label={shop.name} url={shop.url(p.query)} a11y={`${p.name} on ${shop.name}`} />
            ))}
          </View>
        </View>
      ))}
      <Text style={styles.note}>{PAD_GUIDE_NOTE}</Text>
    </View>
  );
}

/** Read the back of the packet — each line, what it tells you. */
export function PacketChecks() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <View style={styles.packet}>
      {PACKET_CHECKS.map((c, i) => {
        const on = open === i;
        return (
          <Pressable
            key={c.title}
            onPress={() => setOpen(on ? null : i)}
            accessibilityRole="button"
            accessibilityState={{ expanded: on }}
            aria-expanded={on}
            style={[styles.packetRow, i > 0 && styles.packetBorder]}
          >
            <View style={styles.packetHead}>
              <Text style={styles.packetNum}>{i + 1}</Text>
              <Text style={styles.packetTitle}>{c.title}</Text>
              {on ? <ChevronUp size={18} color={Theme.colors.textTertiary} /> : <ChevronDown size={18} color={Theme.colors.textTertiary} />}
            </View>
            {on ? <Text style={[styles.text, styles.packetWhat]}>{c.what}</Text> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = createStyles(() => ({
  hours: {
    backgroundColor: Theme.colors.blush,
    borderRadius: Theme.radius.xl,
    borderWidth: 1.5,
    borderColor: Theme.colors.primaryLight,
    padding: Theme.space.md,
    gap: 6,
    marginBottom: Theme.space.md,
  },
  hoursHead: { flexDirection: 'row', alignItems: 'center', gap: Theme.space.sm },
  clock: { width: 44, height: 44, borderRadius: 22, backgroundColor: Theme.colors.primary, alignItems: 'center', justifyContent: 'center' },
  hoursEyebrow: { fontSize: 12, fontWeight: '800', letterSpacing: 0.8, color: Theme.colors.primaryDark },
  hoursBig: { fontSize: 30, lineHeight: 36, fontWeight: '800', color: Theme.colors.textPrimary },
  hoursTitle: { ...Theme.type.label, color: Theme.colors.textPrimary, marginTop: 4 },
  row: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  bullet: { fontSize: 15, lineHeight: 22, color: Theme.colors.primaryDark },
  text: { flex: 1, fontSize: 15, lineHeight: 22, color: Theme.colors.textPrimary },
  picks: { gap: Theme.space.sm, marginBottom: Theme.space.md },
  pick: {
    backgroundColor: Theme.colors.card,
    borderRadius: Theme.radius.xl,
    borderWidth: 1,
    borderColor: Theme.colors.cardBorder,
    padding: Theme.space.md,
    gap: 6,
  },
  pickName: { ...Theme.type.title, color: Theme.colors.textPrimary },
  pickKind: { fontSize: 13, fontWeight: '700', color: Theme.colors.primaryDark, marginBottom: 2 },
  goodFor: { fontSize: 14, lineHeight: 20, color: Theme.colors.textSecondary, marginTop: 2 },
  goodForLabel: { fontWeight: '800', color: Theme.colors.textPrimary },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', backgroundColor: Theme.colors.blush, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontSize: 13, fontWeight: '800', color: Theme.colors.primaryDark },
  buyLabel: { fontSize: 13, fontWeight: '800', color: Theme.colors.textSecondary, marginTop: 6 },
  buys: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  buyHit: { borderRadius: 999 },
  buy: { flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 36, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1, borderColor: Theme.colors.primaryLight },
  buyOn: { backgroundColor: Theme.colors.blush, borderColor: Theme.colors.primary },
  buyText: { fontSize: 14, fontWeight: '700', color: Theme.colors.primaryDark },
  note: { fontSize: 13, lineHeight: 19, color: Theme.colors.textSecondary },
  packet: {
    backgroundColor: Theme.colors.card,
    borderRadius: Theme.radius.xl,
    borderWidth: 1,
    borderColor: Theme.colors.cardBorder,
    paddingHorizontal: Theme.space.md,
    marginBottom: Theme.space.md,
  },
  packetRow: { paddingVertical: 12, minHeight: 48 },
  packetBorder: { borderTopWidth: 1, borderTopColor: Theme.colors.cardBorder },
  packetHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  packetNum: {
    width: 24,
    height: 24,
    borderRadius: 12,
    textAlign: 'center',
    lineHeight: 24,
    fontSize: 13,
    fontWeight: '800',
    overflow: 'hidden',
    color: Theme.colors.onPrimary,
    backgroundColor: Theme.colors.primary,
  },
  packetTitle: { flex: 1, fontSize: 15, fontWeight: '700', color: Theme.colors.textPrimary },
  packetWhat: { marginTop: 6, marginLeft: 34 },
}));
