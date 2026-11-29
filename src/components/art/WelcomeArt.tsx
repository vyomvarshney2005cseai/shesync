import React, { useEffect, useState } from 'react';
import { Animated, Easing, Platform, View, type StyleProp, type ViewStyle } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useReduceMotion } from '@/lib/motion';

/**
 * Welcome-screen artwork, drawn for Unnmegh (original, no stock or web images):
 * three women standing in the clouds ("megh") under a sunrise arch —
 * one with a braid and gajra holding her journal, one with a bun waving with
 * her phone, one with curls and glasses holding chai.
 *
 * Each woman is her own SVG so she can float gently; sparkles twinkle.
 * All motion stops when the phone's "reduce motion" setting is on.
 */

const NATIVE_DRIVER = Platform.OS !== 'web';

// ---------------------------------------------------------------- shapes

const FACE = (ink: string) => `
  <path d="M48.5 58 q4 -4 8 0 M63.5 58 q4 -4 8 0" stroke="${ink}" stroke-width="2" stroke-linecap="round" fill="none"/>
  <path d="M55 68 q5 5 10 0" stroke="${ink}" stroke-width="2" stroke-linecap="round" fill="none"/>
  <ellipse cx="45.5" cy="65" rx="4" ry="2.4" fill="#F07C9E" opacity="0.45"/>
  <ellipse cx="74.5" cy="65" rx="4" ry="2.4" fill="#F07C9E" opacity="0.45"/>`;

const TORSO = (fill: string) =>
  `<path d="M12 190 C12 134 24 100 60 94 C96 100 108 134 108 190 Z" fill="${fill}"/>`;

const NECK = (shade: string) => `<path d="M52 70 h16 v22 q-8 6 -16 0 z" fill="${shade}"/>`;

/** Left: braid with gajra, sage kurta, bindi, jhumkas, journal. */
const WOMAN_JOURNAL = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 190">
  <ellipse cx="60" cy="50" rx="25" ry="24" fill="#2B1B24"/>
  ${NECK('#B57552')}
  ${TORSO('#6FB4A5')}
  <path d="M50 95 Q60 112 70 95 Z" fill="#B57552"/>
  <path d="M49 95 Q60 114 71 95" stroke="#F4C86A" stroke-width="2" fill="none"/>
  <path d="M26 116 C20 132 24 142 40 142" stroke="#5FA394" stroke-width="14" stroke-linecap="round" fill="none"/>
  <path d="M94 116 C100 132 96 140 82 140" stroke="#5FA394" stroke-width="14" stroke-linecap="round" fill="none"/>
  <path d="M80 62 C90 70 90 80 86 90" stroke="#2B1B24" stroke-width="11" stroke-linecap="round" fill="none"/>
  <ellipse cx="86" cy="96" rx="6.5" ry="8" fill="#2B1B24"/>
  <ellipse cx="87" cy="109" rx="6" ry="7.5" fill="#2B1B24"/>
  <ellipse cx="87" cy="121" rx="5.5" ry="7" fill="#2B1B24"/>
  <path d="M82 94 q4 3 8 0 M83 107 q4 3 8 0 M83.5 119 q3.5 3 7 0" stroke="#4A3340" stroke-width="1.4" fill="none"/>
  <circle cx="87" cy="130" r="3" fill="#E36F98"/>
  <path d="M84 132 q3 9 6 0 z" fill="#2B1B24"/>
  <circle cx="90" cy="72" r="2.3" fill="#FFFFFF"/>
  <circle cx="91" cy="78.5" r="2.3" fill="#FFFFFF"/>
  <circle cx="90.5" cy="85" r="2.3" fill="#FFFFFF"/>
  <g transform="rotate(-6 61 140)">
    <rect x="38" y="122" width="46" height="34" rx="4" fill="#C9578C"/>
    <rect x="41" y="125" width="40" height="28" rx="2" fill="#FFF6F9"/>
    <path d="M61 125 v28" stroke="#EBC3D3" stroke-width="1.5"/>
    <path d="M45 132 h12 M45 138 h10 M45 144 h12 M65 132 h12 M65 138 h9" stroke="#EBC3D3" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M72 149 L68.5 145.5 C66.8 143.8 68 141 70.2 141.4 C71.1 141.6 71.6 142.2 72 142.8 C72.4 142.2 72.9 141.6 73.8 141.4 C76 141 77.2 143.8 75.5 145.5 Z" fill="#E36F98"/>
  </g>
  <circle cx="39" cy="142" r="6.5" fill="#C98B67"/>
  <circle cx="83" cy="139" r="6.5" fill="#C98B67"/>
  <ellipse cx="60" cy="56" rx="22" ry="25" fill="#C98B67"/>
  <circle cx="38.5" cy="59" r="4.5" fill="#C98B67"/>
  <circle cx="81.5" cy="59" r="4.5" fill="#C98B67"/>
  <path d="M37 60 C33 34 46 28 60 28 C74 28 87 34 83 60 C80 48 72 41 62.5 39 L60 33.5 L57.5 39 C48 41 40 48 37 60 Z" fill="#2B1B24"/>
  <circle cx="38.5" cy="66.5" r="2" fill="#F4C86A"/>
  <path d="M35.5 71.5 a3 3 0 0 1 6 0 z" fill="#F4C86A"/>
  <circle cx="81.5" cy="66.5" r="2" fill="#F4C86A"/>
  <path d="M78.5 71.5 a3 3 0 0 1 6 0 z" fill="#F4C86A"/>
  <circle cx="60" cy="46" r="1.8" fill="#B8326E"/>
  ${FACE('#3A2230')}
</svg>`;

/** Centre: bun with scrunchie, rose top, waving, phone with a heart. */
const WOMAN_PHONE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 190">
  <circle cx="60" cy="21" r="12" fill="#1F1419"/>
  <ellipse cx="60" cy="52" rx="24" ry="24" fill="#1F1419"/>
  ${NECK('#93593D')}
  ${TORSO('#E36F98')}
  <g fill="#FFFFFF" opacity="0.45">
    <circle cx="30" cy="176" r="2"/><circle cx="44" cy="168" r="2"/><circle cx="84" cy="170" r="2"/>
    <circle cx="96" cy="150" r="2"/><circle cx="72" cy="182" r="2"/><circle cx="24" cy="150" r="2"/>
    <circle cx="80" cy="112" r="2"/><circle cx="40" cy="110" r="2"/>
  </g>
  <path d="M50 96 Q60 106 70 96 Z" fill="#93593D"/>
  <path d="M26 116 C18 140 30 156 50 152" stroke="#D35F89" stroke-width="14" stroke-linecap="round" fill="none"/>
  <path d="M94 114 C106 104 108 88 104 78" stroke="#D35F89" stroke-width="14" stroke-linecap="round" fill="none"/>
  <ellipse cx="103.5" cy="69" rx="7" ry="8" fill="#A86B4C"/>
  <path d="M112.5 58 q4 4 2 10 M116.5 53 q5 6 2.5 15" stroke="#E36F98" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="0.8"/>
  <g transform="rotate(-8 60 136)">
    <rect x="46" y="114" width="28" height="44" rx="6" fill="#3A2E48"/>
    <rect x="49" y="118" width="22" height="34" rx="3.5" fill="#FFE3EC"/>
    <path d="M60 139 L55.6 134.6 C53.6 132.6 55 129 57.8 129.5 C58.9 129.7 59.5 130.4 60 131.1 C60.5 130.4 61.1 129.7 62.2 129.5 C65 129 66.4 132.6 64.4 134.6 Z" fill="#E36F98"/>
    <path d="M53 145 h14 M55 149 h10" stroke="#F3B5CA" stroke-width="2" stroke-linecap="round"/>
  </g>
  <circle cx="50" cy="152" r="7" fill="#A86B4C"/>
  <ellipse cx="60" cy="56" rx="22" ry="25" fill="#A86B4C"/>
  <circle cx="38.5" cy="59" r="4.5" fill="#A86B4C"/>
  <circle cx="81.5" cy="59" r="4.5" fill="#A86B4C"/>
  <path d="M37 62 C32 34 46 28 60 28 C76 28 88 36 83 62 C82 50 76 42 66 40 C56 39 46 44 40 54 Z" fill="#1F1419"/>
  <rect x="51" y="29" width="18" height="5" rx="2.5" fill="#F7B3C8"/>
  <circle cx="38.5" cy="68" r="3" stroke="#F4C86A" stroke-width="1.6" fill="none"/>
  <circle cx="81.5" cy="68" r="3" stroke="#F4C86A" stroke-width="1.6" fill="none"/>
  ${FACE('#2A1620')}
</svg>`;

/** Right: curls, round glasses, lavender sweater, a cup of chai. */
const WOMAN_CHAI = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 190">
  <g fill="#3B2418">
    <circle cx="60" cy="34" r="20"/><circle cx="40" cy="42" r="15"/><circle cx="80" cy="42" r="15"/>
    <circle cx="34" cy="60" r="13"/><circle cx="86" cy="60" r="13"/>
    <circle cx="36" cy="78" r="12"/><circle cx="84" cy="78" r="12"/>
    <circle cx="42" cy="92" r="9"/><circle cx="78" cy="92" r="9"/>
  </g>
  ${NECK('#CC8F69')}
  ${TORSO('#9C86D9')}
  <path d="M50 96 Q60 106 70 96 Z" fill="#CC8F69"/>
  <path d="M49 96 Q60 108 71 96" stroke="#8B74CC" stroke-width="3" fill="none"/>
  <path d="M28 160 h64 M26 172 h68" stroke="#B3A1E6" stroke-width="2" opacity="0.7"/>
  <path d="M26 116 C20 138 30 148 46 146" stroke="#8B74CC" stroke-width="14" stroke-linecap="round" fill="none"/>
  <path d="M94 116 C100 138 90 148 76 146" stroke="#8B74CC" stroke-width="14" stroke-linecap="round" fill="none"/>
  <path d="M55 126 q-3 -5 0 -10 q3 -5 0 -10 M65 126 q-3 -5 0 -10 q3 -5 0 -10" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.9"/>
  <ellipse cx="61" cy="156" rx="20" ry="4" fill="#F3D9E3"/>
  <path d="M76 136 a6 6 0 0 1 0 12" stroke="#FFFFFF" stroke-width="3.2" fill="none"/>
  <path d="M46 132 h30 v10 a15 14 0 0 1 -30 0 z" fill="#FFFFFF"/>
  <path d="M46 136.5 h30" stroke="#E36F98" stroke-width="3"/>
  <circle cx="46" cy="146" r="6.5" fill="#E0A882"/>
  <circle cx="76" cy="146" r="6.5" fill="#E0A882"/>
  <ellipse cx="60" cy="56" rx="22" ry="25" fill="#E0A882"/>
  <g fill="#3B2418">
    <circle cx="44" cy="40" r="9"/><circle cx="54" cy="34" r="10"/><circle cx="66" cy="34" r="10"/>
    <circle cx="77" cy="40" r="9"/><circle cx="39" cy="50" r="6"/><circle cx="81" cy="50" r="6"/>
  </g>
  <ellipse cx="45" cy="66" rx="4" ry="2.4" fill="#F07C9E" opacity="0.45"/>
  <ellipse cx="75" cy="66" rx="4" ry="2.4" fill="#F07C9E" opacity="0.45"/>
  <path d="M49 59 q3 -3 6 0 M65 59 q3 -3 6 0" stroke="#3A2230" stroke-width="2" stroke-linecap="round" fill="none"/>
  <path d="M55 69 q5 5 10 0" stroke="#3A2230" stroke-width="2" stroke-linecap="round" fill="none"/>
  <g stroke="#6B4A7A" stroke-width="1.8" fill="none">
    <circle cx="52" cy="58" r="6.5"/><circle cx="68" cy="58" r="6.5"/><path d="M58.5 57.5 h3"/>
  </g>
</svg>`;

const SPARK = 'M0 -9 C1 -3 3 -1 9 0 C3 1 1 3 0 9 C-1 3 -3 1 -9 0 C-3 -1 -1 -3 0 -9 Z';
const HEART = 'M0 4 L-4.4 -0.4 C-6.4 -2.4 -5 -6 -2.2 -5.5 C-1.1 -5.3 -0.5 -4.6 0 -3.9 C0.5 -4.6 1.1 -5.3 2.2 -5.5 C5 -6 6.4 -2.4 4.4 -0.4 Z';

const cloud = (x: number, y: number, s: number, opacity = 1) => `
  <g transform="translate(${x} ${y}) scale(${s})" fill="#FFFFFF" opacity="${opacity}">
    <circle cx="-14" cy="2" r="10"/><circle cx="0" cy="-5" r="14"/><circle cx="15" cy="2" r="9.5"/>
    <rect x="-24" y="0" width="48" height="12" rx="6"/>
  </g>`;

const flower = (x: number, y: number, petal: string) => `
  <g transform="translate(${x} ${y})">
    <circle cx="0" cy="-5" r="4.5" fill="${petal}"/><circle cx="4.8" cy="-1.5" r="4.5" fill="${petal}"/>
    <circle cx="3" cy="4" r="4.5" fill="${petal}"/><circle cx="-3" cy="4" r="4.5" fill="${petal}"/>
    <circle cx="-4.8" cy="-1.5" r="4.5" fill="${petal}"/><circle cx="0" cy="0" r="2.8" fill="#F4C86A"/>
  </g>`;

const leaf = (x: number, y: number, angle: number, fill = '#6FB4A5') =>
  `<ellipse cx="${x}" cy="${y}" rx="9" ry="4.2" transform="rotate(${angle} ${x} ${y})" fill="${fill}"/>`;

/** Background: soft blobs, sunrise arch, clouds, plants, sparkles, hearts. */
const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 290">
  <defs>
    <linearGradient id="arch" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FAD3E2"/>
      <stop offset="1" stop-color="#E6DBFA"/>
    </linearGradient>
    <radialGradient id="sun" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#FFF4D6"/>
      <stop offset="1" stop-color="#FFD98A"/>
    </radialGradient>
  </defs>
  <circle cx="62" cy="94" r="48" fill="#FFD6E6" opacity="0.7"/>
  <circle cx="306" cy="66" r="42" fill="#E9E0FC" opacity="0.85"/>
  <circle cx="306" cy="222" r="46" fill="#D9F1EA" opacity="0.7"/>
  <circle cx="50" cy="232" r="38" fill="#FFE6D3" opacity="0.85"/>
  <path d="M68 290 V138 A112 112 0 0 1 292 138 V290 Z" fill="url(#arch)"/>
  <path d="M80 290 V140 A100 100 0 0 1 280 140 V290" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.75" stroke-dasharray="1 7" stroke-linecap="round"/>
  <circle cx="180" cy="80" r="40" fill="#FFE7A8" opacity="0.35"/>
  <circle cx="180" cy="80" r="26" fill="url(#sun)"/>
  ${cloud(144, 110, 1.1)}
  ${cloud(229, 82, 0.85, 0.95)}
  ${cloud(52, 40, 0.75, 0.9)}
  ${cloud(312, 138, 0.65, 0.9)}
  <path d="M18 290 C14 250 16 212 34 178" stroke="#5FA394" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  ${leaf(22, 262, -60)}${leaf(12, 240, -120, '#8CC7B9')}${leaf(22, 218, -55)}${leaf(16, 200, -125, '#8CC7B9')}
  ${flower(34, 172, '#F28DB2')}
  <path d="M342 290 C346 250 344 212 326 178" stroke="#5FA394" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  ${leaf(338, 262, 60)}${leaf(348, 240, 120, '#8CC7B9')}${leaf(338, 218, 55)}${leaf(344, 200, 125, '#8CC7B9')}
  ${flower(326, 172, '#B9A5EC')}
  <path transform="translate(112 64) scale(0.7)" d="${SPARK}" fill="#F4C86A"/>
  <path transform="translate(252 118) scale(0.55)" d="${SPARK}" fill="#E36F98"/>
  <path transform="translate(96 150) scale(1.3)" d="${HEART}" fill="#F28DB2" opacity="0.85"/>
  <path transform="translate(262 148) scale(1.1)" d="${HEART}" fill="#E36F98" opacity="0.8"/>
  <path transform="translate(240 40) scale(0.9)" d="${HEART}" fill="#C9A9F0" opacity="0.8"/>
</svg>`;

/** Cloud bank the women stand in; drawn in the page colour so it melts into the page. */
const cloudBank = (page: string, mist: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 48" preserveAspectRatio="none">
  <g fill="${mist}" opacity="0.8">
    <circle cx="22" cy="32" r="16"/><circle cx="66" cy="26" r="19"/><circle cx="114" cy="32" r="16"/>
    <circle cx="160" cy="24" r="19"/><circle cx="204" cy="31" r="16"/><circle cx="250" cy="25" r="19"/>
    <circle cx="298" cy="31" r="16"/><circle cx="342" cy="27" r="18"/>
  </g>
  <g fill="${page}">
    <circle cx="0" cy="44" r="16"/><circle cx="42" cy="40" r="18"/><circle cx="90" cy="44" r="16"/>
    <circle cx="136" cy="38" r="19"/><circle cx="182" cy="44" r="16"/><circle cx="228" cy="38" r="19"/>
    <circle cx="274" cy="44" r="16"/><circle cx="318" cy="40" r="18"/><circle cx="360" cy="44" r="16"/>
    <rect x="0" y="42" width="360" height="6"/>
  </g>
</svg>`;

const sparkle = (color: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 20 20"><path d="${SPARK}" fill="${color}"/></svg>`;

// ---------------------------------------------------------------- motion

function useLoop(still: boolean, duration: number, delay = 0) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (still) {
      v.setValue(0);
      return;
    }
    const ease = Easing.inOut(Easing.sin);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(v, { toValue: 1, duration, easing: ease, useNativeDriver: NATIVE_DRIVER }),
        Animated.timing(v, { toValue: 0, duration, easing: ease, useNativeDriver: NATIVE_DRIVER }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [still, duration, delay, v]);
  return v;
}

function Float({ still, duration, lift, style, children }: { still: boolean; duration: number; lift: number; style: StyleProp<ViewStyle>; children: React.ReactNode }) {
  const v = useLoop(still, duration);
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [0, -lift] });
  return <Animated.View style={[style, { transform: [{ translateY }] }]}>{children}</Animated.View>;
}

function Twinkle({ still, delay, size, color, left, top }: { still: boolean; delay: number; size: number; color: string; left: number; top: number }) {
  const v = useLoop(still, 1100, delay);
  const opacity = still ? 0.9 : v.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] });
  const scale = v.interpolate({ inputRange: [0, 1], outputRange: [0.75, 1.1] });
  return (
    <Animated.View style={{ position: 'absolute', left, top, width: size, height: size, opacity, transform: [{ scale }] }}>
      <SvgXml xml={sparkle(color)} width={size} height={size} />
    </Animated.View>
  );
}

// ---------------------------------------------------------------- hero

/**
 * The illustrated hero. `pageColor` must be the page background and
 * `mistColor` a slightly lighter tone (both already night-mode converted),
 * so the cloud bank the women stand in melts into the page.
 */
export function WelcomeHero({ width, pageColor, mistColor }: { width: number; pageColor: string; mistColor: string }) {
  const still = useReduceMotion();
  const height = Math.round((width * 290) / 360);
  const side = width * 0.29;
  const sideH = (side * 190) / 120;
  const mid = width * 0.34;
  const midH = (mid * 190) / 120;
  const sink = width * 0.02;
  const bankH = (width * 48) / 360;
  const s = width / 360;

  return (
    <View
      style={{ width, height, overflow: 'hidden', pointerEvents: 'none' }}
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View style={{ position: 'absolute', left: 0, top: 0 }}>
        <SvgXml xml={SCENE} width={width} height={height} />
      </View>

      <Twinkle still={still} delay={0} size={16 * s} color="#F4C86A" left={70 * s} top={44 * s} />
      <Twinkle still={still} delay={400} size={14 * s} color="#B9A5EC" left={282 * s} top={34 * s} />
      <Twinkle still={still} delay={800} size={12 * s} color="#E36F98" left={312 * s} top={104 * s} />
      <Twinkle still={still} delay={1200} size={13 * s} color="#F4C86A" left={30 * s} top={124 * s} />

      <Float still={still} duration={2300} lift={4} style={{ position: 'absolute', left: width * 0.08, bottom: -sink, width: side, height: sideH }}>
        <SvgXml xml={WOMAN_JOURNAL} width={side} height={sideH} />
      </Float>
      <Float still={still} duration={2600} lift={4} style={{ position: 'absolute', left: width * 0.63, bottom: -sink, width: side, height: sideH }}>
        <SvgXml xml={WOMAN_CHAI} width={side} height={sideH} />
      </Float>
      <Float still={still} duration={2000} lift={5} style={{ position: 'absolute', left: width * 0.33, bottom: -sink, width: mid, height: midH }}>
        <SvgXml xml={WOMAN_PHONE} width={mid} height={midH} />
      </Float>

      {/* Sits 2 px past the bottom edge so no sliver of the figures shows under it. */}
      <View style={{ position: 'absolute', left: 0, bottom: -2 }}>
        <SvgXml xml={cloudBank(pageColor, mistColor)} width={width} height={bankH + 2} />
      </View>
    </View>
  );
}
