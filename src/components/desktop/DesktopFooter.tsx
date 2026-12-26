import React from 'react';
import { Image, Linking, Pressable, Text, View } from 'react-native';
import { Link, type Href } from 'expo-router';
import { Theme, createStyles, fixedColor } from '@/constants/theme';
import { DownloadApk } from '@/components/common/DownloadApkButton';
import { FEEDBACK_FORM_URL, openUrl } from '@/lib/openExternal';
import type { PressState } from '@/components/ds/interaction';
import { ART } from './art';
import { TornEdge } from './Shapes';

const COLUMNS: { title: string; links: { label: string; href: Href }[] }[] = [
  {
    title: 'Explore',
    links: [
      { label: 'Period calendar', href: '/log-cycle' as Href },
      { label: 'YourGoGirl', href: '/your-go-girl' as Href },
      { label: 'Pad Care', href: '/pad-care' as Href },
      { label: 'Mind & SOS', href: '/mind' as Href },
      { label: 'Indian food', href: '/food' as Href },
      { label: 'Myths & facts', href: '/myths' as Href },
      { label: 'Affordable care', href: '/affordable-care' as Href },
    ],
  },
  {
    title: 'Your data',
    links: [
      { label: 'Privacy dashboard', href: '/privacy-dashboard' as Href },
      { label: 'Export or import', href: '/data' as Href },
      { label: 'Our privacy promise', href: '/privacy' as Href },
      { label: 'Settings', href: '/settings' as Href },
    ],
  },
];

function FooterLink({ label, href }: { label: string; href: Href }) {
  return (
    <Link href={href} asChild>
      <Pressable role="link" style={styles.linkHit}>
        {(s: PressState) => <Text style={[styles.link, s.hovered && styles.linkHover]}>{label}</Text>}
      </Pressable>
    </Link>
  );
}

/** Desktop footer: privacy promise, help lines, links and the medical disclaimer. */
export function DesktopFooter() {
  return (
    <View role="contentinfo" style={styles.wrap}>
      <TornEdge color={Theme.colors.plum} />
      <View style={styles.band}>
        <View style={styles.inner}>
          <View style={styles.brandCol}>
            <View style={styles.brandRow}>
              <Image source={ART.logoMark} style={styles.logo} resizeMode="contain" aria-hidden />
              <Text style={styles.wordmark}>Unnmegh</Text>
            </View>
            <Text style={styles.promise}>
              Your period and wellbeing companion. What you log stays on this phone or computer unless you choose to back it up — no ads, no
              trackers.
            </Text>
          </View>
          {COLUMNS.map((c) => (
            <View key={c.title} style={styles.col}>
              <Text role="heading" aria-level={2} style={styles.colTitle}>
                {c.title}
              </Text>
              {c.links.map((l) => (
                <FooterLink key={l.label} {...l} />
              ))}
            </View>
          ))}
          <View style={styles.col}>
            <Text role="heading" aria-level={2} style={styles.colTitle}>
              Need to talk now?
            </Text>
            <Pressable role="link" onPress={() => void Linking.openURL('tel:14416')} style={styles.linkHit} accessibilityLabel="Call Tele-MANAS 14416, free, 24 by 7">
              {(s: PressState) => <Text style={[styles.link, s.hovered && styles.linkHover]}>Tele-MANAS 14416 · free, 24×7</Text>}
            </Pressable>
            <Pressable role="link" onPress={() => void Linking.openURL('tel:112')} style={styles.linkHit} accessibilityLabel="Call emergency 112">
              {(s: PressState) => <Text style={[styles.link, s.hovered && styles.linkHover]}>Emergency 112</Text>}
            </Pressable>
            <DownloadApk variant="link" testID="footer-download-apk" />
            <Pressable
              role="link"
              onPress={() => void openUrl(FEEDBACK_FORM_URL)}
              style={styles.linkHit}
              accessibilityLabel="Send feedback (opens anonymous form)"
              testID="footer-feedback"
            >
              {(s: PressState) => <Text style={[styles.link, s.hovered && styles.linkHover]}>Send feedback</Text>}
            </Pressable>
          </View>
        </View>
        <View style={styles.bottom}>
          <Text style={styles.small}>
            Not a medical device. Unnmegh helps you notice patterns and prepare for a doctor; it does not diagnose.
          </Text>
          <Text style={styles.small}>© {new Date().getFullYear()} Unnmegh</Text>
        </View>
      </View>
    </View>
  );
}

const styles = createStyles(() => ({
  wrap: { marginTop: Theme.space.xxxl },
  band: { backgroundColor: Theme.colors.plum, paddingTop: Theme.space.xxl, paddingBottom: Theme.space.xl },
  inner: {
    width: '100%',
    maxWidth: 1200,
    alignSelf: 'center',
    paddingHorizontal: Theme.space.xl,
    flexDirection: 'row',
    gap: Theme.space.xxl,
    flexWrap: 'wrap',
  },
  brandCol: { flexBasis: 320, flexGrow: 1.4, gap: Theme.space.sm },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: Theme.space.xs },
  logo: { width: 36, height: 36 },
  wordmark: { fontFamily: Theme.fonts.serif, fontSize: 28, lineHeight: 34, color: Theme.colors.onPlum, fontWeight: '600' },
  promise: { ...Theme.type.body, color: Theme.colors.onPlum, opacity: 0.92, maxWidth: 380 },
  col: { flexBasis: 180, flexGrow: 1, gap: 2 },
  colTitle: { ...Theme.type.eyebrow, color: Theme.colors.plumAccent, textTransform: 'uppercase', marginBottom: Theme.space.xs },
  linkHit: { minHeight: Theme.touch, justifyContent: 'center' },
  link: { ...Theme.type.body, color: Theme.colors.onPlum },
  linkHover: { textDecorationLine: 'underline' },
  bottom: {
    width: '100%',
    maxWidth: 1200,
    alignSelf: 'center',
    paddingHorizontal: Theme.space.xl,
    marginTop: Theme.space.xl,
    paddingTop: Theme.space.md,
    borderTopWidth: 1,
    borderTopColor: fixedColor('rgba(252,239,245,0.22)'),
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Theme.space.md,
    flexWrap: 'wrap',
  },
  small: { ...Theme.type.bodySm, color: Theme.colors.onPlum, opacity: 0.9 },
}));
