import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { BrandIcon } from '@/components/icons/BrandIcon';
import { Theme, createStyles } from '@/constants/theme';
import type { PressState } from '@/components/ds/interaction';
import { useSettingsStore } from '@/store/useSettingsStore';
import type { AppLanguage } from '@/i18n/lang';

/** Each language is written in its own script, so she can find hers whatever is showing. */
export const APP_LANGUAGES: { id: AppLanguage; name: string; native: string; hint: string }[] = [
  { id: 'en', name: 'English', native: 'English', hint: 'The whole app in English' },
  { id: 'hi', name: 'Hindi', native: 'हिन्दी', hint: 'पूरा ऐप हिन्दी में' },
];

/** Two big choices: English / हिन्दी. Changing it switches the whole app and website at once. */
export function LanguagePicker() {
  const lang = useSettingsStore((s) => s.appLanguage);
  const setLang = useSettingsStore((s) => s.setAppLanguage);
  return (
    <View style={styles.row} role="radiogroup" aria-label="App language">
      {APP_LANGUAGES.map((l) => {
        const on = l.id === lang;
        return (
          <Pressable
            key={l.id}
            onPress={() => setLang(l.id)}
            accessibilityRole="radio"
            accessibilityState={{ checked: on, selected: on }}
            aria-checked={on}
            // Spoken in its own language, never translated.
            accessibilityLabel={`${l.native}${l.native !== l.name ? ` (${l.name})` : ''}`}
            style={styles.hit}
          >
            {(p: PressState) => (
              <View style={[styles.option, on && styles.optionOn, (p.hovered || p.pressed) && !on && styles.optionHover]}>
                <Text style={[styles.native, on && styles.nativeOn]}>{l.native}</Text>
                <Text style={styles.hint}>{l.hint}</Text>
                {on ? (
                  <View style={styles.tick}>
                    <Check size={14} color={Theme.colors.onPrimary} />
                  </View>
                ) : null}
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

/** Small "EN · हि" switch for the top bar and the welcome screens. */
export function LanguageToggle({ compact }: { compact?: boolean }) {
  const lang = useSettingsStore((s) => s.appLanguage);
  const setLang = useSettingsStore((s) => s.setAppLanguage);
  return (
    <View style={styles.toggle} role="radiogroup" aria-label="Language / भाषा">
      {APP_LANGUAGES.map((l) => {
        const on = l.id === lang;
        return (
          <Pressable
            key={l.id}
            onPress={() => setLang(l.id)}
            accessibilityRole="radio"
            accessibilityState={{ checked: on, selected: on }}
            aria-checked={on}
            accessibilityLabel={l.native}
            style={[styles.toggleBtn, on && styles.toggleOn]}
          >
            <Text style={[styles.toggleText, on && styles.toggleTextOn]}>{compact ? (l.id === 'en' ? 'EN' : 'हि') : l.native}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Desktop top bar: a globe button that switches between English and हिन्दी, with the current one on a badge. */
export function LanguageButton() {
  const lang = useSettingsStore((s) => s.appLanguage);
  const setLang = useSettingsStore((s) => s.setAppLanguage);
  const next = lang === 'hi' ? 'en' : 'hi';
  const target = APP_LANGUAGES.find((l) => l.id === next)!;
  return (
    <Pressable
      onPress={() => setLang(next)}
      accessibilityRole="button"
      // Read in both languages, so either reader understands it.
      accessibilityLabel={next === 'hi' ? 'EN · हिन्दी में बदलें (Switch to Hindi)' : 'हि · Switch to English (English में बदलें)'}
      style={(p: PressState) => [styles.globe, (p.hovered || p.pressed) && styles.globeOn]}
    >
      <BrandIcon name="language" size={22} color={Theme.colors.textPrimary} accent={Theme.colors.primary} />
      <View style={styles.globeBadge} pointerEvents="none">
        <Text style={styles.globeBadgeText}>{lang === 'hi' ? 'हि' : 'EN'}</Text>
      </View>
      <Text style={styles.srOnly}>{target.native}</Text>
    </Pressable>
  );
}

const styles = createStyles(() => ({
  globe: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  globeOn: { backgroundColor: Theme.colors.blush },
  globeBadge: {
    position: 'absolute',
    right: -2,
    bottom: 2,
    minWidth: 22,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: Theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  globeBadgeText: { fontSize: 10, fontWeight: '800', color: Theme.colors.onPrimary },
  srOnly: { position: 'absolute', width: 1, height: 1, overflow: 'hidden', opacity: 0 },
  row: { flexDirection: 'row', gap: Theme.space.sm, flexWrap: 'wrap' },
  hit: { flexGrow: 1, flexBasis: 140, borderRadius: Theme.radius.lg },
  option: {
    minHeight: 76,
    borderRadius: Theme.radius.lg,
    borderWidth: 1.5,
    borderColor: Theme.colors.cardBorder,
    backgroundColor: Theme.colors.card,
    padding: Theme.space.sm,
    justifyContent: 'center',
  },
  optionOn: { borderColor: Theme.colors.primary, backgroundColor: Theme.colors.blush },
  optionHover: { borderColor: Theme.colors.primaryLight },
  native: { fontSize: 20, fontWeight: '800', color: Theme.colors.textPrimary },
  nativeOn: { color: Theme.colors.primaryDark },
  hint: { ...Theme.type.bodySm, color: Theme.colors.textSecondary, marginTop: 2 },
  tick: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggle: {
    flexDirection: 'row',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Theme.colors.cardBorder,
    backgroundColor: Theme.colors.card,
    padding: 3,
    gap: 2,
  },
  toggleBtn: { minWidth: 40, minHeight: 32, paddingHorizontal: 10, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  toggleOn: { backgroundColor: Theme.colors.primary },
  toggleText: { fontSize: 14, fontWeight: '800', color: Theme.colors.textSecondary },
  toggleTextOn: { color: Theme.colors.onPrimary },
}));
