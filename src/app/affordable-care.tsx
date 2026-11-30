import React, { useState } from 'react';
import { Platform, Pressable, Text, TextInput, View } from 'react-native';
import { Check, ExternalLink, MapPin, Phone, Pill } from 'lucide-react-native';
import { Screen } from '@/components/common/Screen';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { SectionHeader } from '@/components/common/ui';
import { Button, Card } from '@/components/ds';
import type { PressState } from '@/components/ds/interaction';
import { Theme, createStyles } from '@/constants/theme';
import {
  AFFORDABLE_NOTE,
  FINDERS,
  FREE_SERVICES,
  GOVT_CLINIC_HELPS,
  JAN_AUSHADHI,
  cleanPin,
  mapsUrl,
} from '@/constants/affordableCare';
import { callNumber, openUrl } from '@/lib/openExternal';

const WEB = Platform.OS === 'web';

/** A map search: a real link on the website, the maps app on the phone. */
function FinderRow({ title, sub, url }: { title: string; sub: string; url: string }) {
  const linkProps = WEB ? ({ href: url, hrefAttrs: { target: '_blank', rel: 'noopener noreferrer' } } as object) : {};
  return (
    <Pressable
      {...linkProps}
      onPress={WEB ? undefined : () => void openUrl(url)}
      accessibilityRole="link"
      style={styles.finderHit}
    >
      {(p: PressState) => (
        <View style={[styles.finder, (p.hovered || p.pressed) && styles.finderOn]}>
          <View style={styles.pin}>
            <MapPin size={20} color={Theme.colors.primaryDark} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.finderTitle}>{title}</Text>
            <Text style={styles.finderSub}>{sub}</Text>
          </View>
          <ExternalLink size={16} color={Theme.colors.textTertiary} />
        </View>
      )}
    </Pressable>
  );
}

/** Affordable care nearby: Jan Aushadhi Kendras, government clinics and free helplines. */
export default function AffordableCareScreen() {
  const [pin, setPin] = useState('');
  const validPin = cleanPin(pin);

  return (
    <Screen>
      <ScreenHeader title="Affordable care nearby" subtitle="Jan Aushadhi medicines, ₹1 pads and free government clinics" badge="Care" />

      <SectionHeader title="Find near you" subtitle="Opens the map with places close to you" />
      <Card style={styles.block}>
        <Text style={styles.label} nativeID="pin-label">
          Your PIN code (optional)
        </Text>
        <TextInput
          value={pin}
          onChangeText={(t) => setPin(t.replace(/\D/g, '').slice(0, 6))}
          placeholder="e.g. 201009"
          placeholderTextColor={Theme.colors.textTertiary}
          keyboardType="number-pad"
          maxLength={6}
          accessibilityLabel="Your PIN code (optional)"
          aria-labelledby="pin-label"
          style={[styles.input, !pin && { letterSpacing: 0 }]}
        />
        <Text style={styles.hint}>
          {validPin ? `Searching near ${validPin}.` : 'Leave it empty to search near where you are. Not saved anywhere.'}
        </Text>
        {FINDERS.map((f) => (
          <FinderRow key={f.id} title={f.title} sub={f.sub} url={mapsUrl(f.query, validPin)} />
        ))}
      </Card>

      <SectionHeader title="Jan Aushadhi Kendra" subtitle="Government medicine shops with lower prices" />
      <Card tone="mint" style={styles.block}>
        <Text style={styles.body}>{JAN_AUSHADHI.what}</Text>
        <View style={styles.padBox}>
          <Pill size={20} color={Theme.colors.primaryDark} />
          <Text style={styles.padText}>{JAN_AUSHADHI.pads}</Text>
        </View>
        {JAN_AUSHADHI.tips.map((t) => (
          <View key={t} style={styles.row}>
            <Check size={16} color={Theme.colors.strainOptimal} style={{ marginTop: 3 }} />
            <Text style={styles.rowText}>{t}</Text>
          </View>
        ))}
        <View style={styles.actions}>
          <Button
            size="sm"
            title={JAN_AUSHADHI.helplineLabel}
            onPress={() => callNumber(JAN_AUSHADHI.helpline, 'Jan Aushadhi helpline')}
            icon={<Phone size={16} color={Theme.colors.onPrimary} />}
          />
          <Button
            variant="secondary"
            size="sm"
            title="Official website"
            onPress={() => openUrl(JAN_AUSHADHI.site)}
            accessibilityHint="Opens in your browser"
            icon={<ExternalLink size={16} color={Theme.colors.textPrimary} />}
          />
          <Button
            variant="secondary"
            size="sm"
            title="Get the Sugam app"
            onPress={() => openUrl(Platform.OS === 'ios' ? JAN_AUSHADHI.appSearch.ios : JAN_AUSHADHI.appSearch.android)}
            accessibilityHint="Opens the app store"
            icon={<ExternalLink size={16} color={Theme.colors.textPrimary} />}
          />
        </View>
      </Card>

      <SectionHeader title="Free government care" subtitle="See a doctor without spending much" />
      <Card style={styles.block}>
        <Text style={styles.strong}>At a government hospital or health centre you can:</Text>
        {GOVT_CLINIC_HELPS.map((t) => (
          <View key={t} style={styles.row}>
            <Check size={16} color={Theme.colors.strainOptimal} style={{ marginTop: 3 }} />
            <Text style={styles.rowText}>{t}</Text>
          </View>
        ))}
      </Card>
      {FREE_SERVICES.map((s) => (
        <Card key={s.id} style={styles.block}>
          <View style={styles.serviceHead}>
            <Text style={[styles.strong, { flex: 1 }]}>{s.name}</Text>
            <View style={styles.free}>
              <Text style={styles.freeText}>FREE</Text>
            </View>
          </View>
          <Text style={styles.body}>{s.what}</Text>
          <View style={styles.actions}>
            {s.call ? (
              <Button size="sm" title={s.callLabel ?? `Call ${s.call}`} onPress={() => callNumber(s.call!, s.name)} icon={<Phone size={16} color={Theme.colors.onPrimary} />} />
            ) : null}
            {s.url ? (
              <Button
                size="sm"
                variant={s.call ? 'secondary' : 'primary'}
                title={s.urlLabel ?? 'Open'}
                onPress={() => openUrl(s.url!)}
                accessibilityHint="Opens in your browser"
                icon={<ExternalLink size={16} color={s.call ? Theme.colors.textPrimary : Theme.colors.onPrimary} />}
              />
            ) : null}
          </View>
        </Card>
      ))}

      <Text style={styles.foot}>{AFFORDABLE_NOTE}</Text>
    </Screen>
  );
}

const styles = createStyles(() => ({
  block: { gap: 8, marginBottom: Theme.space.sm },
  label: { ...Theme.type.label, color: Theme.colors.textPrimary },
  input: {
    minHeight: 48,
    backgroundColor: Theme.colors.card,
    borderWidth: 1,
    borderColor: Theme.colors.borderStrong,
    borderRadius: Theme.radius.md,
    paddingHorizontal: 16,
    fontSize: 18,
    letterSpacing: 2,
    color: Theme.colors.textPrimary,
  },
  hint: { ...Theme.type.caption, color: Theme.colors.textSecondary, marginBottom: 4 },
  finderHit: { borderRadius: Theme.radius.md },
  finder: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    minHeight: 56,
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    borderColor: Theme.colors.cardBorder,
  },
  finderOn: { backgroundColor: Theme.colors.blush, borderColor: Theme.colors.primaryLight },
  pin: { width: 36, height: 36, borderRadius: 18, backgroundColor: Theme.colors.blush, alignItems: 'center', justifyContent: 'center' },
  finderTitle: { ...Theme.type.label, color: Theme.colors.textPrimary },
  finderSub: { ...Theme.type.caption, color: Theme.colors.textSecondary },
  body: { ...Theme.type.bodySm, color: Theme.colors.textSecondary },
  strong: { ...Theme.type.label, color: Theme.colors.textPrimary },
  padBox: { flexDirection: 'row', gap: 8, alignItems: 'center', padding: 12, borderRadius: Theme.radius.md, backgroundColor: Theme.colors.card },
  padText: { flex: 1, ...Theme.type.body, fontWeight: '700', color: Theme.colors.textPrimary },
  row: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  rowText: { flex: 1, ...Theme.type.bodySm, color: Theme.colors.textPrimary },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  serviceHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  free: { backgroundColor: Theme.colors.sageLight, paddingHorizontal: 8, paddingVertical: 4, borderRadius: Theme.radius.full },
  freeText: { fontSize: 12, fontWeight: '800', color: Theme.colors.sageTeal, letterSpacing: 0.6 },
  foot: { ...Theme.type.caption, color: Theme.colors.textTertiary, textAlign: 'center', marginTop: Theme.space.sm },
}));
