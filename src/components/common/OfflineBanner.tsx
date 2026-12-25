import React from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { WifiOff } from 'lucide-react-native';
import { Theme, createStyles } from '@/constants/theme';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { useAppStore } from '@/store/useAppStore';

/**
 * Slim banner shown automatically on the website whenever the browser loses
 * internet access, reassuring her that her saved data is available offline.
 */
export function OfflineBanner() {
  const { online } = useOnlineStatus();
  const signedIn = useAppStore((s) => s.isAuthenticated || s.isGuest);

  if (Platform.OS !== 'web' || online) return null;

  return (
    <Pressable
      onPress={() => (signedIn ? router.push('/privacy-dashboard' as Href) : undefined)}
      accessibilityRole={signedIn ? 'button' : 'text'}
      accessibilityLabel={
        signedIn
          ? 'You are offline. Showing data saved on this device. Tap to see what is saved offline.'
          : 'You are offline. Unnmegh works from saved data on this device.'
      }
      style={styles.bar}
      testID="offline-banner"
    >
      <View style={styles.inner}>
        <WifiOff size={16} color={Theme.colors.textPrimary} />
        <Text style={styles.text}>
          {signedIn
            ? 'You’re offline — using data saved on this device. Tap to view.'
            : 'You’re offline — Unnmegh works on this device.'}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = createStyles(() => ({
  bar: {
    width: '100%',
    backgroundColor: Theme.colors.archPeach,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.cardBorder,
    paddingVertical: 10,
    paddingHorizontal: Theme.space.md,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  text: {
    ...Theme.type.bodySm,
    fontWeight: '700',
    color: Theme.colors.textPrimary,
    textAlign: 'center',
    flexShrink: 1,
  },
}));
