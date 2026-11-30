// Development twin of jsx-runtime.ts.
import { Fragment, jsxDEV as reactJsxDEV } from 'react/jsx-dev-runtime';
import { Text } from 'react-native';
import { translateProps } from './translate';

export { Fragment };

type Args = Parameters<typeof reactJsxDEV>;

const NO_SPACING = { letterSpacing: 0 };

export function jsxDEV(type: Args[0], props: Args[1], key: Args[2], isStatic: Args[3], source?: Args[4], self?: Args[5]) {
  let next = translateProps(props as Record<string, unknown>) as Record<string, unknown>;
  if (next !== props && type === Text && next.style) next = { ...next, style: [next.style, NO_SPACING] };
  return reactJsxDEV(type, next as Args[1], key, isStatic, source, self);
}
