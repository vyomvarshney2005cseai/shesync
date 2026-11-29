import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { Ban, Check } from 'lucide-react-native';
import { Theme, createStyles, fixedColor } from '@/constants/theme';
import { Button } from '@/components/ds';
import { BrandIcon, type BrandIconName } from '@/components/icons/BrandIcon';
import type { PressState } from '@/components/ds/interaction';
import { PRIVACY_LINES } from '@/constants/privacy';
import { useAppStore } from '@/store/useAppStore';
import { ROUTES } from '@/lib/routes';
import { Container, DesktopPage } from './DesktopPage';
import { DesktopHero } from './DesktopHero';
import { TornEdge } from './Shapes';
import { anim } from './motion';
import { Eyebrow, SerifHeading } from './Type';

const PROMISE_ICON: Record<string, { icon: BrandIconName; tint: string; ink: string }> = {
  phone: { icon: 'phone', tint: '#EDE7FB', ink: '#5B3AA6' },
  backup: { icon: 'cloud', tint: '#E1F0EA', ink: '#22684E' },
  never: { icon: 'privacy', tint: '#FCE4EC', ink: '#A12C5E' },
};

const NEVER = [
  'Sell your data — to anyone',
  'Show you ads',
  'Use ad, analytics or tracking SDKs',
  'Track your location',
  'Upload your voice notes, YourGoGirl chats or SOS contact',
];

const CONTROLS: { icon: BrandIconName; title: string; text: string; cta: string; href: Href; needsAccount?: boolean }[] = [
  {
    icon: 'account',
    title: 'Use it without an account',
    text: 'Try everything as a guest. Nothing leaves this device until you choose to back it up.',
    cta: 'Create an account — only if you want a backup',
    href: '/signup' as Href,
  },
  { icon: 'lock', title: 'Lock it with a PIN', text: 'Add an app-lock PIN (or fingerprint / Face ID on your phone) so no one else can open it.', cta: 'Set up app lock', href: ROUTES.appLock, needsAccount: true },
  { icon: 'eye', title: 'See everything we keep', text: 'The privacy dashboard lists what is on this device, what is backed up and when.', cta: 'Open privacy dashboard', href: '/privacy-dashboard' as Href, needsAccount: true },
  { icon: 'exportData', title: 'Take it with you — or delete it', text: 'Export a copy any time, or delete your data and account for good from Settings.', cta: 'Export or delete', href: ROUTES.data, needsAccount: true },
];

const FAQ = [
  {
    q: 'Can anyone see my period dates?',
    a: 'Without an account they never leave this device. With an account they are sent over an encrypted connection to your own backup, so they come back on a new phone.',
  },
  {
    q: 'Do you sell my data or show ads?',
    a: 'No. Unnmegh has no ads and no ad, analytics or tracking SDKs, and we never sell your data.',
  },
  {
    q: 'What do crash reports contain?',
    a: 'Only the error and the app version — no name and none of your logs. You can switch them off in Settings → Privacy.',
  },
  {
    q: 'How do I delete everything?',
    a: 'Settings → Account → Leave and delete data. You can export a copy first. Without an account, nothing is backed up at all.',
  },
];

function Card({ children, style }: { children: React.ReactNode; style?: object }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

/** Desktop privacy promise: why women can trust Unnmegh with their data. */
export function DesktopPrivacyPage({ onClose }: { onClose: () => void }) {
  const signedIn = useAppStore((s) => s.isAuthenticated);
  const isGuest = useAppStore((s) => s.isGuest);
  return (
    <DesktopPage>
      <DesktopHero
        eyebrow="Your privacy comes first"
        title="Your body, your data."
        subtitle="Unnmegh is built so your periods, moods and private notes stay yours. No ads. No selling. No tracking — ever."
        art="shield"
        tone="lilac"
        actions={
          signedIn ? (
            <>
              <Button title="See what’s stored" onPress={() => router.push('/privacy-dashboard' as Href)} />
              <Button variant="secondary" title="Export or delete my data" onPress={() => router.push(ROUTES.data)} />
            </>
          ) : (
            <Button title="Start without an account" onPress={() => router.replace('/welcome' as Href)} />
          )
        }
        extra={
          <View style={styles.chips}>
            {['Works without an account', 'App lock with a PIN', 'Delete everything any time'].map((t) => (
              <View key={t} style={styles.chip}>
                <Check size={16} color={Theme.colors.strainOptimal} />
                <Text style={styles.chipText}>{t}</Text>
              </View>
            ))}
          </View>
        }
      />

      {/* Our three promises */}
      <View style={styles.band}>
        <Container>
          <View style={styles.head}>
            <Eyebrow>Our promise to you</Eyebrow>
            <SerifHeading level={2}>Three things we will always do</SerifHeading>
          </View>
          <View style={styles.row3}>
            {PRIVACY_LINES.map((l, i) => {
              const ic = PROMISE_ICON[l.id];
              return (
                <View key={l.id} style={styles.col3} {...anim('rise')}>
                  <Card style={[styles.promise, i === 1 && styles.promiseMid]}>
                    <View style={[styles.bigIcon, { backgroundColor: fixedColor(ic.tint) }]}>
                      <BrandIcon name={ic.icon} size={30} color={fixedColor(ic.ink)} accent={fixedColor(ic.ink)} />
                    </View>
                    <Text style={styles.promiseTitle} role="heading" aria-level={3}>
                      {l.title}
                    </Text>
                    <Text style={styles.body}>{l.text}</Text>
                  </Card>
                </View>
              );
            })}
          </View>
        </Container>
      </View>

      {/* What we never do */}
      <View style={{ backgroundColor: Theme.colors.cream }}>
        <TornEdge color={Theme.colors.plum} />
      </View>
      <View style={styles.plum}>
        <Container style={styles.plumRow}>
          <View style={styles.plumHead}>
            <Text style={styles.plumEyebrow}>No fine print</Text>
            <Text style={styles.plumTitle} role="heading" aria-level={2}>
              What Unnmegh never does
            </Text>
            <Text style={styles.plumBody}>Period trackers hold some of the most private things in your life. We decided early what we will never do with them.</Text>
          </View>
          <View style={styles.neverList}>
            {NEVER.map((n) => (
              <View key={n} style={styles.neverRow}>
                <View style={styles.neverIcon}>
                  <Ban size={18} color={Theme.colors.plumAccent} />
                </View>
                <Text style={styles.neverText}>{n}</Text>
              </View>
            ))}
          </View>
        </Container>
      </View>
      <View style={{ backgroundColor: Theme.colors.cream }}>
        <TornEdge color={Theme.colors.plum} flip />
      </View>

      {/* You're in control */}
      <View style={styles.band}>
        <Container>
          <View style={styles.head}>
            <Eyebrow>You’re in control</Eyebrow>
            <SerifHeading level={2}>Your choices, one tap away</SerifHeading>
          </View>
          <View style={styles.grid2}>
            {CONTROLS.filter((c, i) => (i === 0 ? isGuest || !signedIn : signedIn || !c.needsAccount)).map((c) => (
              <Pressable key={c.title} onPress={() => router.push(c.href)} role="link" accessibilityLabel={`${c.title}. ${c.cta}`} style={styles.ctlHit}>
                {(s: PressState) => (
                  <View style={[styles.card, styles.ctl, (s.hovered || s.focused) && styles.ctlOn]}>
                    <View style={styles.ctlIcon}>
                      <BrandIcon name={c.icon} size={26} color={Theme.colors.primaryDark} accent={Theme.colors.primary} />
                    </View>
                    <View style={{ flex: 1, gap: 4 }}>
                      <Text style={styles.ctlTitle}>{c.title}</Text>
                      <Text style={styles.body}>{c.text}</Text>
                      <Text style={styles.ctlCta}>{c.cta} →</Text>
                    </View>
                  </View>
                )}
              </Pressable>
            ))}
          </View>
        </Container>
      </View>

      {/* Questions women ask us */}
      <View style={[styles.band, { backgroundColor: Theme.colors.card }]}>
        <Container>
          <View style={styles.head}>
            <Eyebrow>Honest answers</Eyebrow>
            <SerifHeading level={2}>Questions women ask us</SerifHeading>
          </View>
          <View style={styles.grid2}>
            {FAQ.map((f) => (
              <View key={f.q} style={[styles.card, styles.faq]}>
                <View style={styles.faqHead}>
                  <View style={styles.faqHeart} {...anim('beat')}>
                    <BrandIcon name="care" size={20} color={Theme.colors.primary} accent={Theme.colors.primary} />
                  </View>
                  <Text style={styles.ctlTitle} role="heading" aria-level={3}>
                    {f.q}
                  </Text>
                </View>
                <Text style={styles.body}>{f.a}</Text>
              </View>
            ))}
          </View>
          <View style={styles.closeRow}>
            <Button title="Got it" onPress={onClose} />
          </View>
        </Container>
      </View>
    </DesktopPage>
  );
}

const styles = createStyles(() => ({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Theme.space.xs, marginTop: Theme.space.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Theme.space.sm,
    minHeight: 36,
    borderRadius: Theme.radius.full,
    backgroundColor: Theme.colors.card,
    borderWidth: 1,
    borderColor: Theme.colors.cardBorder,
  },
  chipText: { ...Theme.type.bodySm, fontWeight: '600', color: Theme.colors.textPrimary },
  band: { backgroundColor: Theme.colors.cream, paddingVertical: Theme.space.xxxl },
  head: { alignItems: 'center', gap: Theme.space.xs, marginBottom: Theme.space.xl, position: 'relative' },
  row3: { flexDirection: 'row', gap: Theme.space.lg, alignItems: 'stretch' },
  col3: { flex: 1 },
  card: {
    backgroundColor: Theme.colors.card,
    borderRadius: Theme.radius.xl,
    borderWidth: 1,
    borderColor: Theme.colors.cardBorder,
    padding: Theme.space.lg,
  },
  promise: { flex: 1, alignItems: 'center', gap: Theme.space.sm, borderTopLeftRadius: 120, borderTopRightRadius: 120, paddingTop: Theme.space.xl },
  promiseMid: { borderColor: Theme.colors.primary, borderWidth: 2 },
  bigIcon: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  promiseTitle: { fontFamily: Theme.fonts.serif, ...Theme.type.serifTitle, color: Theme.colors.plumInk, fontWeight: '600', textAlign: 'center' },
  body: { ...Theme.type.body, color: Theme.colors.textSecondary, textAlign: 'left' },
  plum: { backgroundColor: Theme.colors.plum, paddingVertical: Theme.space.xxl },
  plumRow: { flexDirection: 'row', gap: Theme.space.xxl, alignItems: 'center' },
  plumHead: { flex: 1, gap: Theme.space.sm },
  plumEyebrow: { ...Theme.type.eyebrow, color: Theme.colors.plumAccent, textTransform: 'uppercase' },
  plumTitle: { fontFamily: Theme.fonts.serif, ...Theme.type.displayM, color: Theme.colors.onPlum, fontWeight: '600' },
  plumBody: { ...Theme.type.bodyL, color: Theme.colors.onPlum },
  neverList: { flex: 1, gap: Theme.space.sm },
  neverRow: { flexDirection: 'row', alignItems: 'center', gap: Theme.space.sm },
  neverIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: fixedColor('rgba(244,166,198,0.5)'),
  },
  neverText: { ...Theme.type.bodyL, color: Theme.colors.onPlum, flex: 1 },
  grid2: { flexDirection: 'row', flexWrap: 'wrap', gap: Theme.space.lg },
  ctlHit: { width: 'calc(50% - 12px)' as unknown as number, borderRadius: Theme.radius.xl },
  ctl: { flexDirection: 'row', gap: Theme.space.md, alignItems: 'flex-start', minHeight: 150 },
  ctlOn: { borderColor: Theme.colors.primary, backgroundColor: Theme.colors.blush },
  ctlIcon: { width: 52, height: 52, borderRadius: 26, backgroundColor: Theme.colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  ctlTitle: { ...Theme.type.title, color: Theme.colors.textPrimary, flexShrink: 1 },
  ctlCta: { ...Theme.type.label, color: Theme.colors.primaryDark, marginTop: Theme.space.xs },
  faq: { width: 'calc(50% - 12px)' as unknown as number, gap: Theme.space.xs },
  faqHead: { flexDirection: 'row', alignItems: 'center', gap: Theme.space.sm },
  faqHeart: { width: 40, height: 40, borderRadius: 20, backgroundColor: Theme.colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  closeRow: { alignItems: 'center', marginTop: Theme.space.xl },
}));
