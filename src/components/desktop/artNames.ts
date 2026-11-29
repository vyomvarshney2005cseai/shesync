/** Names of the original illustrations (assets/illustrations) — no images here, so phones can import it. */
export type ArtName = 'journal' | 'tea' | 'phone' | 'stretch' | 'meditate' | 'study' | 'shield';
export type ArtTone = 'pink' | 'peach' | 'lilac' | 'sage';

/** What each illustration shows, for screen readers. */
export const ART_LABELS: Record<ArtName, string> = {
  journal: 'Illustration: a young woman holding her cycle journal',
  tea: 'Illustration: a young woman relaxing with a cup of tea',
  phone: 'Illustration: a young woman showing her cycle on her phone',
  stretch: 'Illustration: a young woman stretching',
  meditate: 'Illustration: a young woman meditating',
  study: 'Illustration: a young woman studying with headphones',
  shield: 'Illustration: a young woman holding a shield with a heart-shaped lock',
};
