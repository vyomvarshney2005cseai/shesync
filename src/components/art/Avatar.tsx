import React, { useState } from 'react';
import { Image, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Check, ImagePlus, X } from 'lucide-react-native';
import { Theme, createStyles } from '@/constants/theme';
import { Button } from '@/components/ds';
import type { PressState } from '@/components/ds/interaction';
import { useAppStore } from '@/store/useAppStore';
import type { ArtName } from '@/components/desktop/artNames';
import { GIRLS } from './images';
import { DrawnGirl } from './DrawnGirl';
import { HAIR_STYLES, SKIN_TONES, drawnId, parseDrawn, type ToneId } from '@/lib/avatarDraw';

/** Where each illustration's face is (600 × 800 artwork), for round avatars. */
const FACE: Record<ArtName, { cx: number; cy: number; scale: number }> = {
  journal: { cx: 300, cy: 232, scale: 1 },
  tea: { cx: 300, cy: 236, scale: 1 },
  phone: { cx: 300, cy: 232, scale: 1 },
  stretch: { cx: 300, cy: 318, scale: 0.8 },
  meditate: { cx: 300, cy: 212, scale: 0.74 },
  study: { cx: 300, cy: 250, scale: 1 },
  shield: { cx: 300, cy: 230, scale: 1 },
};

export const AVATAR_CHOICES: { id: ArtName; label: string }[] = [
  { id: 'journal', label: 'With her journal' },
  { id: 'tea', label: 'With a cup of tea' },
  { id: 'phone', label: 'With her phone' },
  { id: 'study', label: 'Studying' },
  { id: 'stretch', label: 'Stretching' },
  { id: 'meditate', label: 'Meditating' },
  { id: 'shield', label: 'Strong and safe' },
];

/** An illustrated girl's face in a circle. */
export function GirlFace({ art, size }: { art: ArtName; size: number }) {
  const f = FACE[art];
  const w = (size * 2.35) / f.scale;
  const h = (w * 4) / 3;
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', backgroundColor: Theme.colors.archPink }}>
      <Image
        source={GIRLS[art]}
        resizeMode="cover"
        style={{ position: 'absolute', width: w, height: h, left: size / 2 - (f.cx / 600) * w, top: size / 2 - (f.cy / 800) * h + size * 0.08 }}
      />
    </View>
  );
}

/** Her profile picture: photo, chosen illustrated girl, or her initial. */
export function Avatar({ size = 44, ring = false }: { size?: number; ring?: boolean }) {
  const userName = useAppStore((s) => s.userName);
  const userPhoto = useAppStore((s) => s.userPhoto);
  const userAvatar = useAppStore((s) => s.userAvatar);
  const initial = (userName || 'U').trim().charAt(0).toUpperCase();
  const inner = userPhoto ? (
    <Image source={{ uri: userPhoto }} style={{ width: size, height: size, borderRadius: size / 2 }} />
  ) : userAvatar && parseDrawn(userAvatar) ? (
    <DrawnGirl tone={parseDrawn(userAvatar)!.tone.id} hair={parseDrawn(userAvatar)!.hair.id} size={size} />
  ) : userAvatar && userAvatar in FACE ? (
    <GirlFace art={userAvatar as ArtName} size={size} />
  ) : (
    <View style={[styles.initialBox, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={[styles.initial, { fontSize: Math.round(size * 0.4) }]}>{initial}</Text>
    </View>
  );
  if (!ring) return inner;
  return <View style={[styles.ring, { borderRadius: size / 2 + 3 }]}>{inner}</View>;
}

/** Choose a profile picture: one of the illustrated girls, a photo, or her initial. */
export function AvatarPicker({ visible, onClose, onPickPhoto }: { visible: boolean; onClose: () => void; onPickPhoto?: () => void }) {
  const userAvatar = useAppStore((s) => s.userAvatar);
  const userPhoto = useAppStore((s) => s.userPhoto);
  const setUserAvatar = useAppStore((s) => s.setUserAvatar);
  const clearUserPhoto = useAppStore((s) => s.clearUserPhoto);
  const drawn = parseDrawn(userAvatar);
  const [tone, setTone] = useState<ToneId>(drawn?.tone.id ?? 't4');
  const pickTone = (t: ToneId) => {
    setTone(t);
    // Already a drawn girl: change her skin tone straight away.
    if (drawn && !userPhoto) setUserAvatar(drawnId(t, drawn.hair.id));
  };
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={styles.backdropHit} onPress={onClose} accessibilityLabel="Close" />
        <View style={styles.sheet} role="dialog" aria-label="Choose your avatar">
          <View style={styles.head}>
            <Text style={styles.title}>Choose your avatar</Text>
            <Button variant="secondary" size="sm" iconOnly onPress={onClose} accessibilityLabel="Close" icon={<X size={20} color={Theme.colors.textSecondary} />} />
          </View>
          <Text style={styles.sub}>Girls of every colour, drawn by us — or use a photo.</Text>
          <ScrollView contentContainerStyle={styles.scroll}>
            <Text style={styles.section}>Pick a skin tone</Text>
            <View style={styles.tones} role="radiogroup" aria-label="Skin tone">
              {SKIN_TONES.map((t) => {
                const on = t.id === tone;
                return (
                  <Pressable
                    key={t.id}
                    onPress={() => pickTone(t.id)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    aria-checked={on}
                    accessibilityLabel={t.label}
                    style={[styles.tone, { backgroundColor: t.skin }, on && styles.toneOn]}
                  >
                    {on ? <Check size={16} color={tone >= 't5' ? '#FFFFFF' : '#2B1A1A'} /> : null}
                  </Pressable>
                );
              })}
            </View>
            <Text style={styles.section}>Pick a look</Text>
            <View style={styles.grid} role="radiogroup" aria-label="Hairstyle">
              {HAIR_STYLES.map((h) => {
                const id = drawnId(tone, h.id);
                const on = !userPhoto && userAvatar === id;
                return (
                  <Pressable
                    key={h.id}
                    onPress={() => {
                      setUserAvatar(id);
                      onClose();
                    }}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    aria-checked={on}
                    accessibilityLabel={h.label}
                    style={styles.choiceHit}
                  >
                    {(st: PressState) => (
                      <View style={[styles.choice, on && styles.choiceOn, (st.hovered || st.pressed) && !on && styles.choiceHover]}>
                        <DrawnGirl tone={tone} hair={h.id} size={68} />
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
            <Text style={styles.section}>Or one of our painted girls</Text>
            <View style={styles.grid} role="radiogroup" aria-label="Painted girls">
            {AVATAR_CHOICES.map((c) => {
              const on = !userPhoto && userAvatar === c.id;
              return (
                <Pressable
                  key={c.id}
                  onPress={() => {
                    setUserAvatar(c.id);
                    onClose();
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  aria-checked={on}
                  accessibilityLabel={c.label}
                  style={styles.choiceHit}
                >
                  {(s: PressState) => (
                    <View style={[styles.choice, on && styles.choiceOn, (s.hovered || s.pressed) && !on && styles.choiceHover]}>
                      <GirlFace art={c.id} size={68} />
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
          </ScrollView>
          <View style={styles.actions}>
            {onPickPhoto ? (
              <Button
                variant="secondary"
                title="Use a photo"
                icon={<ImagePlus size={18} color={Theme.colors.textPrimary} />}
                onPress={() => {
                  onClose();
                  onPickPhoto();
                }}
              />
            ) : null}
            <Button
              variant="tertiary"
              title="Use my initial"
              onPress={() => {
                clearUserPhoto();
                onClose();
              }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = createStyles(() => ({
  initialBox: { backgroundColor: Theme.colors.primary, alignItems: 'center', justifyContent: 'center' },
  initial: { color: Theme.colors.onPrimary, fontWeight: '800' },
  ring: { padding: 3, backgroundColor: Theme.colors.primaryLight },
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Theme.space.md, backgroundColor: 'rgba(43, 20, 40, 0.5)' },
  backdropHit: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  sheet: { width: '100%', maxWidth: 480, maxHeight: '90%', backgroundColor: Theme.colors.background, borderRadius: 28, padding: Theme.space.lg, gap: Theme.space.xs },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { ...Theme.type.h3, color: Theme.colors.textPrimary },
  sub: { ...Theme.type.body, color: Theme.colors.textSecondary },
  scroll: { paddingVertical: Theme.space.sm, gap: Theme.space.xs },
  section: { ...Theme.type.label, color: Theme.colors.textPrimary, marginTop: Theme.space.xs },
  tones: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center', paddingVertical: 4 },
  tone: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'rgba(0,0,0,0.12)' },
  toneOn: { borderColor: Theme.colors.primary, borderWidth: 3, transform: [{ scale: 1.1 }] },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Theme.space.xs, justifyContent: 'center', paddingVertical: Theme.space.xs },
  choiceHit: { borderRadius: 48 },
  choice: { padding: 5, borderRadius: 48, borderWidth: 3, borderColor: 'transparent' },
  choiceOn: { borderColor: Theme.colors.primary },
  choiceHover: { borderColor: Theme.colors.archPink },
  tick: { position: 'absolute', right: 2, bottom: 2, width: 24, height: 24, borderRadius: 12, backgroundColor: Theme.colors.primary, alignItems: 'center', justifyContent: 'center' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: Theme.space.sm, justifyContent: 'center' },
}));
