export const Platform = { OS: 'android', Version: 34, select: (o: any) => o.android ?? o.default };
export const AppState = { addEventListener: () => ({ remove() {} }), currentState: 'active' };
export const StyleSheet = { create: (o: any) => o };
export const useWindowDimensions = () => ({ width: 390, height: 844, scale: 2, fontScale: 1 });
