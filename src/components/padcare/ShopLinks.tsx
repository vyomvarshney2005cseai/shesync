import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ExternalLink } from 'lucide-react-native';
import { Theme, createStyles, fixedColor } from '@/constants/theme';
import { Chip } from '@/components/ds';
import type { PressState } from '@/components/ds/interaction';
import { openUrl } from '@/lib/openExternal';
import { usePadCareStore } from '@/store/usePadCareStore';
import { FROM_PRODUCT, SHOPS, SHOP_ITEMS, type ShopItemId } from '@/lib/shopLinks';

/** Pad Care → "Buy pads & period products": pick an item, open a shop. */
export function ShopLinks() {
  const product = usePadCareStore((s) => s.product);
  const [item, setItem] = useState<ShopItemId>(FROM_PRODUCT[product] ?? 'pads');
  const chosen = SHOP_ITEMS.find((x) => x.id === item) ?? SHOP_ITEMS[0];
  return (
    <View style={styles.card}>
      <Text style={styles.label}>What do you need?</Text>
      <View style={styles.chips}>
        {SHOP_ITEMS.map((x) => (
          <Chip key={x.id} small label={x.label} selected={x.id === item} onPress={() => setItem(x.id)} accessibilityRole="radio" />
        ))}
      </View>
      <View style={styles.shops}>
        {SHOPS.map((s) => (
          <Pressable
            key={s.id}
            onPress={() => void openUrl(s.url(chosen.query))}
            accessibilityRole="link"
            accessibilityLabel={`Search ${chosen.label} on ${s.name}`}
            style={styles.shopHit}
          >
            {(p: PressState) => (
              <View style={[styles.shop, (p.hovered || p.pressed) && styles.shopOn]}>
                <View style={[styles.logo, { backgroundColor: fixedColor(s.color) }]}>
                  <Text style={[styles.logoText, s.id !== 'zepto' && styles.logoTextDark]}>{s.name.charAt(0)}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.shopName}>{s.name}</Text>
                  <Text style={styles.shopNote}>{s.note}</Text>
                </View>
                <ExternalLink size={18} color={Theme.colors.textTertiary} />
              </View>
            )}
          </Pressable>
        ))}
      </View>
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
  shops: { gap: Theme.space.xs },
  shopHit: { borderRadius: Theme.radius.lg },
  shop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Theme.space.sm,
    minHeight: 56,
    paddingHorizontal: Theme.space.sm,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.cardBorder,
  },
  shopOn: { borderColor: Theme.colors.primary, backgroundColor: Theme.colors.blush },
  logo: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  logoText: { fontSize: 18, fontWeight: '800', color: fixedColor('#FFFFFF') },
  logoTextDark: { color: fixedColor('#1A1A1A') },
  shopName: { ...Theme.type.title, color: Theme.colors.textPrimary },
  shopNote: { ...Theme.type.bodySm, color: Theme.colors.textSecondary },
  privacy: { ...Theme.type.bodySm, color: Theme.colors.textSecondary },
}));
