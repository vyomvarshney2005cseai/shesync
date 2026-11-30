import React, { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { AuthGate } from '@/components/common/AuthGate';
import { Screen } from '@/components/common/Screen';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { SectionHeader } from '@/components/common/ui';
import { Button, IconBadge } from '@/components/ds';
import type { PressState } from '@/components/ds/interaction';
import { Theme, createStyles } from '@/constants/theme';
import { useNotifications } from '@/hooks/useNotifications';
import { useSettingsStore } from '@/store/useSettingsStore';
import type { AppNotification, NotificationKind } from '@/lib/notifications';

const GROUPS: { kind: NotificationKind; title: string; subtitle: string }[] = [
  { kind: 'today', title: 'Today', subtitle: 'Things to do now' },
  { kind: 'soon', title: 'Coming up', subtitle: 'From your own cycle' },
  { kind: 'tip', title: 'Tips for you', subtitle: 'Small steps that help' },
  { kind: 'new', title: 'What’s new in Unnmegh', subtitle: 'Recently added' },
];

export default function NotificationsScreen() {
  return (
    <AuthGate>
      <Notifications />
    </AuthGate>
  );
}

function Notifications() {
  const { items } = useNotifications();
  const seenAtOpen = useSettingsStore((s) => s.seenNotifications);
  const markSeen = useSettingsStore((s) => s.markNotificationsSeen);
  // What was new when she opened the page keeps its dot until she leaves.
  const [fresh] = React.useState(() => new Set(items.filter((n) => !seenAtOpen.includes(n.id)).map((n) => n.id)));
  useEffect(() => {
    markSeen(items.map((n) => n.id));
  }, [items, markSeen]);

  return (
    <Screen>
      <ScreenHeader title="Notifications" subtitle="Worked out on your device from your own logs — nothing is sent anywhere." fallbackHref="/(tabs)" />
      {GROUPS.map((g) => {
        const list = items.filter((n) => n.kind === g.kind);
        if (!list.length) return null;
        return (
          <React.Fragment key={g.kind}>
            <SectionHeader title={g.title} subtitle={g.subtitle} />
            <View style={styles.list}>
              {list.map((n) => (
                <Item key={n.id} n={n} fresh={fresh.has(n.id)} />
              ))}
            </View>
          </React.Fragment>
        );
      })}
      <SectionHeader title="Reminders" subtitle="Phone notifications for check-ins, periods and pad changes" />
      <View style={styles.list}>
        <Button variant="secondary" title="Reminder settings" onPress={() => router.push('/settings?section=reminders' as Href)} fullWidth />
      </View>
    </Screen>
  );
}

function Item({ n, fresh }: { n: AppNotification; fresh: boolean }) {
  const body = (
    <>
      <IconBadge name={n.icon} tone={n.tone} size={44} />
      <View style={styles.text}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{n.title}</Text>
          {fresh ? <View style={styles.dot} role="img" aria-label="New" /> : null}
        </View>
        <Text style={styles.body}>{n.body}</Text>
        {n.action ? <Text style={styles.cta}>{n.action.label}</Text> : null}
      </View>
      {n.action ? <ChevronRight size={20} color={Theme.colors.textTertiary} /> : null}
    </>
  );
  if (!n.action) return <View style={styles.card}>{body}</View>;
  const href = n.action.href;
  return (
    <Pressable onPress={() => router.push(href as Href)} accessibilityRole="button" style={styles.hit}>
      {(s: PressState) => <View style={[styles.card, (s.hovered || s.pressed) && styles.cardOn]}>{body}</View>}
    </Pressable>
  );
}

const styles = createStyles(() => ({
  list: { gap: Theme.space.sm, marginBottom: Theme.space.md },
  hit: { borderRadius: Theme.radius.xl },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Theme.space.sm,
    padding: Theme.space.md,
    borderRadius: Theme.radius.xl,
    backgroundColor: Theme.colors.card,
    borderWidth: 1,
    borderColor: Theme.colors.cardBorder,
  },
  cardOn: { borderColor: Theme.colors.primary, backgroundColor: Theme.colors.blush },
  text: { flex: 1, gap: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: Theme.space.xs },
  title: { ...Theme.type.title, color: Theme.colors.textPrimary, flexShrink: 1 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Theme.colors.primary },
  body: { ...Theme.type.body, color: Theme.colors.textSecondary },
  cta: { ...Theme.type.label, color: Theme.colors.primaryDark, marginTop: 4 },
}));
