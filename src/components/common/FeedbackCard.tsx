import React from 'react';
import { Text, View } from 'react-native';
import { ChevronRight, MessageSquareHeart } from 'lucide-react-native';
import { Card } from '@/components/ds';
import { Theme, createStyles } from '@/constants/theme';
import { FEEDBACK_FORM_URL, openUrl } from '@/lib/openExternal';

/**
 * Cross-platform (Android APK + website) card opening the anonymous
 * Unnmegh feedback Google Form.
 */
export function FeedbackCard() {
  return (
    <Card
      onPress={() => void openUrl(FEEDBACK_FORM_URL)}
      style={styles.card}
      accessibilityLabel="Send feedback. Takes 2 minutes — help us improve Unnmegh."
      testID="home-feedback-card"
    >
      <View style={styles.row}>
        <View style={styles.iconWrap}>
          <MessageSquareHeart size={20} color={Theme.colors.primaryDark} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Share feedback</Text>
          <Text style={styles.sub}>Takes 2 min — report a bug or suggest a feature.</Text>
        </View>
        <ChevronRight size={20} color={Theme.colors.textTertiary} />
      </View>
    </Card>
  );
}

const styles = createStyles(() => ({
  card: {
    marginHorizontal: Theme.space.md,
    marginTop: Theme.space.md,
  },
  row: {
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
  title: {
    ...Theme.type.label,
    fontSize: 16,
    lineHeight: 22,
    color: Theme.colors.textPrimary,
  },
  sub: {
    ...Theme.type.bodySm,
    color: Theme.colors.textSecondary,
    marginTop: 2,
  },
}));
