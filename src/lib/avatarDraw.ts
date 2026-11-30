// Drawn avatars: our own simple illustrated girl in every skin tone and
// several hairstyles (incl. a headscarf). Stored as "drawn:<tone>:<hair>".
// Pure data, so it is unit-tested.

export const SKIN_TONES = [
  { id: 't1', label: 'Very light', skin: '#FBE3D3', shade: '#EDC7B0' },
  { id: 't2', label: 'Light', skin: '#F3CCAA', shade: '#E2AF8A' },
  { id: 't3', label: 'Light wheatish', skin: '#E6B48A', shade: '#D29A6E' },
  { id: 't4', label: 'Wheatish', skin: '#D49B6C', shade: '#BC8155' },
  { id: 't5', label: 'Tan', skin: '#B97D50', shade: '#A0663D' },
  { id: 't6', label: 'Brown', skin: '#95603A', shade: '#7D4D2C' },
  { id: 't7', label: 'Dark brown', skin: '#704428', shade: '#5B341D' },
  { id: 't8', label: 'Deep', skin: '#4E2E1C', shade: '#3E2314' },
] as const;

export const HAIR_STYLES = [
  { id: 'long', label: 'Long hair', top: '#D94F7B' },
  { id: 'bun', label: 'Bun with bindi', top: '#8E6CC8' },
  { id: 'curly', label: 'Curly hair', top: '#E3A33A' },
  { id: 'bob', label: 'Bob cut', top: '#3B9C8B' },
  { id: 'braid', label: 'Side braid', top: '#E0739A' },
  { id: 'hijab', label: 'Headscarf', top: '#5E7FC9' },
  { id: 'pixie', label: 'Short hair', top: '#C8574F' },
  { id: 'ponytail', label: 'Ponytail', top: '#6F9E54' },
] as const;

export type ToneId = (typeof SKIN_TONES)[number]['id'];
export type HairId = (typeof HAIR_STYLES)[number]['id'];
export type DrawnAvatarId = `drawn:${ToneId}:${HairId}`;

export const drawnId = (tone: ToneId, hair: HairId): DrawnAvatarId => `drawn:${tone}:${hair}`;

export function parseDrawn(id: string | null | undefined): { tone: (typeof SKIN_TONES)[number]; hair: (typeof HAIR_STYLES)[number] } | null {
  if (!id || !id.startsWith('drawn:')) return null;
  const [, t, h] = id.split(':');
  const tone = SKIN_TONES.find((x) => x.id === t);
  const hair = HAIR_STYLES.find((x) => x.id === h);
  return tone && hair ? { tone, hair } : null;
}

/** Hair colour that suits the tone (all dark, softer brown on lighter skin for variety). */
export function hairColour(toneIndex: number, hair: HairId): string {
  if (hair === 'hijab') return '#2A1A14';
  return ['#5A3A24', '#3B2418', '#2A1A12', '#1F140E', '#1C120C', '#18100A', '#140C08', '#120A06'][toneIndex] ?? '#1F140E';
}
