import React, { useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { ExternalLink } from 'lucide-react-native';
import { Theme, createStyles, fixedColor } from '@/constants/theme';
import { Chip } from '@/components/ds';
import type { PressState } from '@/components/ds/interaction';
import { openUrl } from '@/lib/openExternal';
import { usePadCareStore } from '@/store/usePadCareStore';
import { FROM_PRODUCT, SHOPS, SHOP_GROUPS, SHOP_ITEMS, SHOP_KINDS, type ShopGroup, type ShopItemId } from '@/lib/shopLinks';

const WEB = Platform.OS === 'web';

/** Pad Care → "Buy pads & period products": pick an item, open a shop. */
export function ShopLinks() {
  const product = usePadCareStore((s) => s.product);
  const [item, setItem] = useState<ShopItemId>(FROM_PRODUCT[product] ?? 'pads');
  const chosen = SHOP_ITEMS.find((x) => x.id === item) ?? SHOP_ITEMS[0];
  const [group, setGroup] = useState<ShopGroup>(chosen.group);
  return (
    <View style={styles.card}>
      <Text style={styles.label}>What do you need?</Text>
      <View style={styles.chips} role="tablist" aria-label="Kinds of products">
        {SHOP_GROUPS.map((g) => (
          <Chip key={g.id} small label={g.label} selected={g.id === group} onPress={() => setGroup(g.id)} accessibilityRole="tab" />
        ))}
      </View>
      <View style={styles.chips} role="radiogroup" aria-label="Product">
        {SHOP_ITEMS.filter((x) => x.group === group).map((x) => (
          <Chip key={x.id} small label={x.label} selected={x.id === item} onPress={() => setItem(x.id)} accessibilityRole="radio" />
        ))}
      </View>

      <Text style={styles.searching}>
        {`Search “${chosen.label}” on:`}
      </Text>
      {SHOP_KINDS.map((k) => (
        <View key={k.id} style={styles.kind}>
          <Text style={styles.kindLabel}>{k.label}</Text>
          <View style={styles.shops}>
            {SHOPS.filter((s) => s.kind === k.id).map((s) => {
              const url = s.url(chosen.query);
              // Website: a real link (opens in a new tab, works with long-press and middle-click).
              const linkProps = WEB ? ({ href: url, hrefAttrs: { target: '_blank', rel: 'noopener noreferrer' } } as object) : {};
              return (
                <Pressable
                  key={s.id}
                  {...linkProps}
                  onPress={WEB ? undefined : () => void openUrl(url)}
                  accessibilityRole="link"
                  accessibilityLabel={`Search ${chosen.label} on ${s.name}`}
                  style={styles.shopHit}
                >
                  {(p: PressState) => (
                    <View style={[styles.shop, (p.hovered || p.pressed) && styles.shopOn]}>
                      <View style={[styles.logo, { backgroundColor: fixedColor(s.color) }]}>
                        <Text style={[styles.logoText, s.dark && styles.logoTextDark]}>{s.name.charAt(0)}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.shopName} numberOfLines={1}>
                          {s.name}
                        </Text>
                        <Text style={styles.shopNote} numberOfLines={1}>
                          {s.note}
                        </Text>
                      </View>
                      <ExternalLink size={16} color={Theme.colors.textTertiary} />
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
      <Text style={styles.privacy}>Opens the shop’s own website or app. Unnmegh shares nothing with shops and earns nothing from them.</Text>
    </View>
  );
}

const styles = createStyles(() => ({
  card: {
    backgroundColor: Theme.colors.card,
    borderRadius: Theme.radius.xl,
    borderWidth: 1,
    borderColor: Theme.colors.cardBorder,
    padding: Theme.space.md,
    gap: Theme.space.sm,
    marginBottom: Theme.space.md,
  },
  label: { ...Theme.type.label, color: Theme.colors.textPrimary },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Theme.space.xs },
  searching: { ...Theme.type.label, color: Theme.colors.textPrimary, marginTop: 4 },
  kind: { gap: 6 },
  kindLabel: { fontSize: 13, fontWeight: '800', color: Theme.colors.textSecondary },
  shops: { flexDirection: 'row', flexWrap: 'wrap', gap: Theme.space.xs },
  shopHit: { borderRadius: Theme.radius.lg, flexGrow: 1, flexBasis: 150, maxWidth: '100%' },
  shop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Theme.space.xs,
    minHeight: 52,
    paddingHorizontal: Theme.space.xs,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.cardBorder,
  },
  shopOn: { borderColor: Theme.colors.primary, backgroundColor: Theme.colors.blush },
  logo: { width: 32, height: 32, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  logoText: { fontSize: 16, fontWeight: '800', color: fixedColor('#FFFFFF') },
  logoTextDark: { color: fixedColor('#1A1A1A') },
  shopName: { fontSize: 15, fontWeight: '700', color: Theme.colors.textPrimary },
  shopNote: { fontSize: 13, color: Theme.colors.textSecondary },
  privacy: { ...Theme.type.bodySm, color: Theme.colors.textSecondary },
}));
