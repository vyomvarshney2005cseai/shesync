import React from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { Theme } from '@/constants/theme';
import { BRAND_ICONS, type BrandIconName, type Paint, type Shape } from './brandIconData';

export type { BrandIconName } from './brandIconData';

/** Rendered stroke width in px, the same at every size. */
const STROKE_PX = 1.75;
const ACCENT_OPACITY = 0.18;

// Painted look: a soft watercolour wash behind each icon, a little colour
// "bleed" beside its filled parts and, from 20px up, a faint second pencil
// line — so every icon looks hand-painted and drawn, not machine-made.
const WASHES = [
  'M5.2 8.1C6.6 4.4 11.8 3.2 15.6 4.6C19.6 6.1 21.2 10.4 19.8 14.3C18.3 18.4 13.9 20.6 9.9 19.4C5.7 18.1 3.8 11.9 5.2 8.1Z',
  'M4.6 11.2C4.3 7.2 8.1 4.1 12.3 4.3C16.9 4.5 20.1 7.6 19.7 11.9C19.3 16.4 15.8 19.9 11.6 19.6C7.5 19.3 4.9 15.3 4.6 11.2Z',
  'M6.1 6.9C8.9 4.2 14.6 4.1 17.6 6.8C20.5 9.4 20.4 14.6 17.4 17.5C14.3 20.4 9.1 20.2 6.3 17.4C3.6 14.6 3.4 9.5 6.1 6.9Z',
];
const WASH_OPACITY = 0.13;
const BLEED_OPACITY = 0.1;
const PENCIL_OPACITY = 0.32;
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

/**
 * One of Unnmegh's own duotone icons.
 *   <BrandIcon name="padCare" color={Theme.colors.primary} />
 * `color` is the outline (currentColor), `accent` the soft fill (defaults to `color`).
 * With `label` it is announced as an image; without, screen readers skip it.
 */
export function BrandIcon({
  name,
  size = 24,
  color = Theme.colors.textPrimary,
  accent,
  label,
  painted = true,
}: {
  name: BrandIconName;
  size?: number;
  color?: string;
  accent?: string;
  label?: string;
  /** Hand-painted look (default). Off = the plain duotone icon. */
  painted?: boolean;
}) {
  const fillColor = accent ?? color;
  const sw = (STROKE_PX * 24) / size;
  const paintProps = (paint: Paint = 'stroke') => ({
    fill: paint === 'accent' || paint === 'both' ? fillColor : paint === 'solid' ? color : 'none',
    fillOpacity: paint === 'accent' || paint === 'both' ? ACCENT_OPACITY : 1,
    stroke: paint === 'accent' || paint === 'solid' ? 'none' : color,
    strokeWidth: sw,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  });
  const a11y = label
    ? { accessible: true, accessibilityRole: 'image' as const, accessibilityLabel: label, 'aria-label': label, role: 'img' as const }
    : { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const, 'aria-hidden': true };

  const h = hash(name);
  const pencil = painted && size >= 20;
  const shapes = BRAND_ICONS[name].shapes as Shape[];
  const draw = (s: Shape, key: string, props: object) => {
    if ('p' in s) return <Path key={key} d={s.p} fillRule={s.evenOdd ? 'evenodd' : 'nonzero'} {...props} />;
    if ('c' in s) return <Circle key={key} cx={s.c[0]} cy={s.c[1]} r={s.c[2]} {...props} />;
    if ('r' in s) return <Rect key={key} x={s.r[0]} y={s.r[1]} width={s.r[2]} height={s.r[3]} rx={s.r[4]} {...props} />;
    return <Ellipse key={key} cx={s.e[0]} cy={s.e[1]} rx={s.e[2]} ry={s.e[3]} {...props} />;
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...a11y}>
      {painted ? (
        <G transform={`rotate(${(h % 7) * 14 - 42} 12 12)`}>
          <Path d={WASHES[h % WASHES.length]} fill={fillColor} fillOpacity={WASH_OPACITY} />
        </G>
      ) : null}
      {shapes.map((s, i) => {
        const paint = s.paint ?? 'stroke';
        const props = paintProps(paint);
        const filled = paint === 'accent' || paint === 'both';
        const stroked = paint === 'stroke' || paint === 'both';
        return (
          <G key={i}>
            {painted && filled ? (
              <G transform="translate(0.7 0.6)">{draw(s, 'bleed', { fill: fillColor, fillOpacity: BLEED_OPACITY, stroke: 'none' })}</G>
            ) : null}
            {draw(s, 'main', props)}
            {pencil && stroked ? (
              <G transform="translate(-0.4 0.35)">
                {draw(s, 'pencil', {
                  fill: 'none',
                  stroke: color,
                  strokeOpacity: PENCIL_OPACITY,
                  strokeWidth: sw * 0.5,
                  strokeLinecap: 'round' as const,
                  strokeLinejoin: 'round' as const,
                })}
              </G>
            ) : null}
          </G>
        );
      })}
    </Svg>
  );
}
