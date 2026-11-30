// The app's JSX runtime (babel.config.js → jsxImportSource '@/i18n'):
// React's own runtime, with text passed through the Hindi dictionary.
import { Fragment, jsx as reactJsx, jsxs as reactJsxs } from 'react/jsx-runtime';
import { Text } from 'react-native';
import { translateProps } from './translate';

export { Fragment };

type Args = Parameters<typeof reactJsx>;

// Letter-spacing pulls Devanagari letters apart (the website does the same in global.css).
const NO_SPACING = { letterSpacing: 0 };

function props(type: Args[0], p: Args[1]): Args[1] {
  const next = translateProps(p as Record<string, unknown>) as Record<string, unknown>;
  if (next !== p && type === Text && next.style) return { ...next, style: [next.style, NO_SPACING] } as Args[1];
  return next as Args[1];
}

export function jsx(type: Args[0], p: Args[1], key?: Args[2]) {
  return reactJsx(type, props(type, p), key);
}

export function jsxs(type: Args[0], p: Args[1], key?: Args[2]) {
  return reactJsxs(type, props(type, p), key);
}
