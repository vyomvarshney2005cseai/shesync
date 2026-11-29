import { useFonts } from 'expo-font';

/**
 * Fraunces (SIL Open Font License, assets/fonts/OFL.txt) for the desktop
 * website's serif headings. Text shows in Georgia until it has loaded.
 */
export function useDesktopFonts(): boolean {
  const [loaded] = useFonts({
    'Fraunces-SemiBold': require('@/../assets/fonts/Fraunces-SemiBold.ttf'),
    'Fraunces-SemiBoldItalic': require('@/../assets/fonts/Fraunces-SemiBoldItalic.ttf'),
  });
  return loaded;
}
