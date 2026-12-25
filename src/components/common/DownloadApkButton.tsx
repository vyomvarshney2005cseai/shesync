import React from 'react';
import { Platform, Pressable, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Download, Smartphone } from 'lucide-react-native';
import { Theme, createStyles } from '@/constants/theme';
import { Button, Card } from '@/components/ds';
import type { PressState } from '@/components/ds/interaction';
import { APK_FILE_NAME, APK_SIZE_LABEL, downloadApk, resolveApkUrl } from '@/lib/apkDownload';

export interface DownloadApkProps {
  variant?: 'card' | 'button' | 'link';
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Web-only button/card to download the Unnmegh Android APK (`Unnmegh.apk`).
 * Renders nothing on iOS/Android native apps.
 */
export function DownloadApk({ variant = 'button', style, testID = 'download-apk' }: DownloadApkProps) {
  if (Platform.OS !== 'web') return null;

  const url = resolveApkUrl();
  const onPress = () => {
    downloadApk(url);
  };

  if (variant === 'link') {
    return (
      <Pressable
        onPress={onPress}
        role="link"
        accessibilityLabel={`Download Android APK (${APK_SIZE_LABEL})`}
        style={[styles.linkHit, style]}
        testID={testID}
      >
        {(s: PressState) => (
          <View style={styles.linkRow}>
            <Download size={16} color={Theme.colors.onPlum} />
            <Text style={[styles.linkText, s.hovered && styles.linkHover]}>Download Android APK ({APK_SIZE_LABEL})</Text>
          </View>
        )}
      </Pressable>
    );
  }

  if (variant === 'card') {
    return (
      <Card style={[styles.card, style]} testID={testID}>
        <View style={styles.cardRow}>
          <View style={styles.iconWrap}>
            <Smartphone size={22} color={Theme.colors.primaryDark} />
          </View>
          <View style={styles.cardText}>
            <Text style={styles.cardTitle}>Get the Android app</Text>
            <Text style={styles.cardSub}>{APK_FILE_NAME} · {APK_SIZE_LABEL} · works fully offline</Text>
          </View>
        </View>
        <Button
          variant="secondary"
          size="sm"
          title="Download APK"
          icon={<Download size={16} color={Theme.colors.textPrimary} />}
          onPress={onPress}
          accessibilityLabel={`Download ${APK_FILE_NAME} (${APK_SIZE_LABEL})`}
          style={styles.cardBtn}
          testID={`${testID}-btn`}
        />
      </Card>
    );
  }

  return (
    <Button
      variant="secondary"
      title={`Download Android APK`}
      icon={<Download size={18} color={Theme.colors.textPrimary} />}
      onPress={onPress}
      accessibilityLabel={`Download ${APK_FILE_NAME} (${APK_SIZE_LABEL})`}
      style={style}
      testID={testID}
    />
  );
}

const styles = createStyles(() => ({
  card: {
    marginHorizontal: Theme.space.md,
    marginTop: Theme.space.md,
    gap: Theme.space.sm,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Theme.space.sm,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: Theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardText: {
    flex: 1,
    gap: 2,
  },
  cardTitle: {
    ...Theme.type.label,
    fontSize: 16,
    lineHeight: 22,
    color: Theme.colors.textPrimary,
  },
  cardSub: {
    ...Theme.type.bodySm,
    color: Theme.colors.textSecondary,
  },
  cardBtn: {
    alignSelf: 'flex-start',
  },
  linkHit: {
    minHeight: Theme.touch,
    justifyContent: 'center',
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  linkText: {
    ...Theme.type.body,
    color: Theme.colors.onPlum,
  },
  linkHover: {
    textDecorationLine: 'underline',
  },
}));
