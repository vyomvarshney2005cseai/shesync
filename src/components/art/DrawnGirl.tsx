import React from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { Theme } from '@/constants/theme';
import { HAIR_STYLES, SKIN_TONES, hairColour, type HairId, type ToneId } from '@/lib/avatarDraw';

/**
 * Our own drawn girl for avatars: any skin tone, any hairstyle. 100 × 100,
 * drawn back to front: hair behind, clothes, neck, face, front hair.
 */
export function DrawnGirl({ tone, hair, size, label }: { tone: ToneId; hair: HairId; size: number; label?: string }) {
  const ti = Math.max(0, SKIN_TONES.findIndex((t) => t.id === tone));
  const t = SKIN_TONES[ti];
  const style = HAIR_STYLES.find((h) => h.id === hair) ?? HAIR_STYLES[0];
  const hc = hairColour(ti, hair);
  const scarf = '#6B8BD6';
  const a11y = label
    ? { accessible: true, accessibilityRole: 'image' as const, accessibilityLabel: label, role: 'img' as const, 'aria-label': label }
    : { 'aria-hidden': true, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const };
  const ink = '#2B1A1A';
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" {...a11y}>
      <Circle cx={50} cy={50} r={50} fill={Theme.colors.archPink} />

      {/* Hair behind the head */}
      {hair === 'long' ? <Path d="M27 46 C25 21 39 15 50 15 C62 15 76 21 73 46 L77 84 C66 89 34 89 23 84 Z" fill={hc} /> : null}
      {hair === 'braid' ? (
        <G>
          <Path d="M28 46 C26 22 39 15 50 15 C62 15 75 22 72 46 L72 60 C64 62 36 62 28 60 Z" fill={hc} />
          {[62, 70, 78, 86].map((y, i) => (
            <Ellipse key={y} cx={70 + (i % 2 ? 2 : 0)} cy={y} rx={6} ry={5} fill={hc} />
          ))}
        </G>
      ) : null}
      {hair === 'bob' ? <Path d="M26 50 C23 25 38 16 50 16 C62 16 77 25 74 50 L74 64 C66 67 34 67 26 64 Z" fill={hc} /> : null}
      {hair === 'curly' ? (
        <G fill={hc}>
          <Circle cx={50} cy={34} r={26} />
          <Circle cx={28} cy={44} r={14} />
          <Circle cx={72} cy={44} r={14} />
          <Circle cx={30} cy={60} r={11} />
          <Circle cx={70} cy={60} r={11} />
          <Circle cx={36} cy={20} r={12} />
          <Circle cx={64} cy={20} r={12} />
        </G>
      ) : null}
      {hair === 'ponytail' ? <Path d="M66 26 C82 26 86 44 80 62 C78 70 72 72 70 66 C74 54 74 40 64 34 Z" fill={hc} /> : null}
      {hair === 'bun' ? <Circle cx={50} cy={15} r={10} fill={hc} /> : null}
      {hair === 'hijab' ? <Path d="M23 50 C21 23 35 11 50 11 C65 11 79 23 77 50 C77 66 71 76 63 80 L72 100 L28 100 L37 80 C29 76 23 66 23 50 Z" fill={scarf} /> : null}

      {/* Clothes and neck */}
      <Path d="M16 100 C18 81 33 74 50 74 C67 74 82 81 84 100 Z" fill={style.top} />
      {hair !== 'hijab' ? <Rect x={43} y={62} width={14} height={15} rx={6} fill={t.shade} /> : null}

      {/* Ears and earrings */}
      {hair !== 'hijab' ? (
        <G>
          <Circle cx={31} cy={49} r={4.5} fill={t.skin} />
          <Circle cx={69} cy={49} r={4.5} fill={t.skin} />
          <Circle cx={31} cy={55} r={1.8} fill="#E8B23A" />
          <Circle cx={69} cy={55} r={1.8} fill="#E8B23A" />
        </G>
      ) : null}

      {/* Face */}
      <Ellipse cx={50} cy={47} rx={19} ry={22} fill={t.skin} />

      {/* Front hair */}
      {hair === 'long' || hair === 'braid' ? <Path d="M30 45 C29 26 41 19 52 20 C63 21 71 29 70 45 C64 34 57 29 49 30 C42 31 35 36 30 45 Z" fill={hc} /> : null}
      {hair === 'bun' ? <Path d="M30 45 C29 28 40 22 50 22 C61 22 71 28 70 45 C66 34 58 29 50 29 C42 29 34 34 30 45 Z" fill={hc} /> : null}
      {hair === 'bob' ? <Path d="M31 41 C32 26 41 20 50 20 C59 20 68 26 69 41 C60 37 40 37 31 41 Z" fill={hc} /> : null}
      {hair === 'curly' ? (
        <G fill={hc}>
          <Circle cx={38} cy={30} r={7} />
          <Circle cx={50} cy={27} r={7} />
          <Circle cx={62} cy={30} r={7} />
        </G>
      ) : null}
      {hair === 'pixie' ? (
        <G fill={hc}>
          <Path d="M30 46 C28 25 40 16 51 16 C62 16 72 24 70 46 L68 50 C66 40 34 40 32 50 Z" />
          <Path d="M30 42 C32 24 46 18 58 20 C68 23 71 32 70 42 C62 31 47 29 30 42 Z" />
        </G>
      ) : null}
      {hair === 'ponytail' ? <Path d="M30 45 C29 26 41 19 51 19 C62 19 71 27 70 45 C66 33 58 28 50 28 C42 28 34 34 30 45 Z" fill={hc} /> : null}
      {hair === 'hijab' ? <Path d="M29 42 C31 24 41 17 50 17 C59 17 69 24 71 42 C65 30 58 26 50 26 C42 26 35 30 29 42 Z" fill={scarf} /> : null}

      {/* Bindi */}
      {hair === 'bun' ? <Circle cx={50} cy={38} r={1.6} fill="#C2185B" /> : null}

      {/* Brows, eyes, cheeks, nose and smile */}
      <Path d="M39 41 Q43 39 46 41 M54 41 Q57 39 61 41" stroke={ink} strokeWidth={1.3} strokeLinecap="round" fill="none" opacity={0.85} />
      {/* Eye whites keep the eyes clear on every skin tone. */}
      <Ellipse cx={43} cy={47} rx={3.4} ry={3.6} fill="#FFFFFF" />
      <Ellipse cx={57} cy={47} rx={3.4} ry={3.6} fill="#FFFFFF" />
      <Ellipse cx={43} cy={47} rx={2.2} ry={2.8} fill={ink} />
      <Ellipse cx={57} cy={47} rx={2.2} ry={2.8} fill={ink} />
      <Circle cx={43.8} cy={46} r={0.7} fill="#FFFFFF" />
      <Circle cx={57.8} cy={46} r={0.7} fill="#FFFFFF" />
      <Circle cx={38} cy={55} r={3.6} fill="#E86F8E" opacity={0.35} />
      <Circle cx={62} cy={55} r={3.6} fill="#E86F8E" opacity={0.35} />
      <Path d="M50 50 Q49 54 51 54.5" stroke={t.shade} strokeWidth={1.3} strokeLinecap="round" fill="none" />
      <Path d="M45 58 Q50 62.5 55 58" stroke={ti >= 5 ? '#F2A3B5' : '#9E3B4F'} strokeWidth={1.8} strokeLinecap="round" fill="none" />
    </Svg>
  );
}
