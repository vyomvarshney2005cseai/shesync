/**
 * Desktop website motion: adds data-anim="…" (react-native-web `dataSet`),
 * animated by src/global.css. Turned off when less motion is asked for.
 */
export type AnimName = 'float' | 'twinkle' | 'sway' | 'rise' | 'beat';
export const anim = (name: AnimName) => ({ dataSet: { anim: name } }) as {};
