import React from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { Link, router, usePathname, type Href } from 'expo-router';
import { Theme, createStyles } from '@/constants/theme';
import { CENTRED_ROUTES, useBreakpoint, useViewportDimensions } from '@/hooks/useBreakpoint';
import { useAppStore } from '@/store/useAppStore';
import { Button } from '@/components/ds';
import { BrandIcon } from '@/components/icons/BrandIcon';
import type { PressState } from '@/components/ds/interaction';
import { useDesktopFonts } from './fonts';
import { useNotifications } from '@/hooks/useNotifications';
import { Avatar } from '@/components/art/Avatar';
import { LanguageButton } from '@/components/language/LanguagePicker';
import { ART } from './art';

const LINKS: { href: Href; label: string; active: (p: string) => boolean; icon?: 'privacy' }[] = [
  { href: '/', label: 'Home', active: (p) => p === '/' },
  { href: '/your-go-girl' as Href, label: 'YourGoGirl', active: (p) => p.startsWith('/your-go-girl') },
  { href: '/move' as Href, label: 'Move', active: (p) => p.startsWith('/move') || p.startsWith('/fitness') },
  { href: '/mind' as Href, label: 'Mind', active: (p) => p.startsWith('/mind') || p.startsWith('/games') || p.startsWith('/study') },
  { href: '/report' as Href, label: 'Report', active: (p) => p.startsWith('/report') },
  // Privacy sits in the main bar on purpose: it is part of why women trust Unnmegh.
  { href: '/privacy' as Href, label: 'Privacy', active: (p) => p.startsWith('/privacy'), icon: 'privacy' },
  { href: '/profile' as Href, label: 'Profile', active: (p) => p.startsWith('/profile') },
];

/**
 * Desktop (≥ 960px): the bottom tab bar becomes this top bar — logo,
 * the six sections, then Settings, her avatar and "Log today".
 */
export function DesktopTopNav() {
  const bp = useBreakpoint();
  const pathname = usePathname();
  useDesktopFonts();
  const signedIn = useAppStore((s) => s.isAuthenticated || s.isGuest);
  const isGuest = useAppStore((s) => s.isGuest);
  const { unread } = useNotifications();
  const { width } = useViewportDimensions();
  // Below 1280px: logo mark only, tighter links, and "Create account" moves into Log today.
  const roomy = width >= 1280;
  if (bp !== 'desktop' || !signedIn || CENTRED_ROUTES.includes(pathname)) return null;

  return (
    <View role="navigation" aria-label="Main" style={styles.bar}>
      <View style={styles.inner}>
        <Link href="/" asChild>
          <Pressable style={styles.brand} accessibilityLabel="Unnmegh home" role="link">
            <Image source={ART.logoMark} style={styles.logo} resizeMode="contain" aria-hidden />
            {roomy ? <Text style={styles.wordmark}>Unnmegh</Text> : null}
          </Pressable>
        </Link>

        <View style={styles.links}>
          {LINKS.map((l) => {
            const on = l.active(pathname);
            return (
              <Link key={l.label} href={l.href} asChild>
                <Pressable role="link" aria-current={on ? 'page' : undefined} style={styles.link}>
                  {(s: PressState) => (
                    <View style={[styles.linkInner, !roomy && styles.linkInnerTight, s.hovered && !on && styles.linkHover]}>
                      <View style={styles.linkLabel}>
                        {l.icon ? <BrandIcon name={l.icon} size={17} color={on ? Theme.colors.plumInk : Theme.colors.primaryDark} accent={Theme.colors.primary} /> : null}
                        <Text style={[styles.linkText, on && styles.linkTextOn, s.hovered && !on && styles.linkTextHover]}>{l.label}</Text>
                      </View>
                      <View style={[styles.underline, on && styles.underlineOn]} />
                    </View>
                  )}
                </Pressable>
              </Link>
            );
          })}
        </View>

        <View style={styles.actions}>
          <LanguageButton />
          <View>
            <Button
              variant="tertiary"
              size="sm"
              iconOnly
              onPress={() => router.push('/notifications' as Href)}
              accessibilityLabel={unread ? `Notifications, ${unread} new` : 'Notifications'}
              icon={<BrandIcon name="bell" size={22} color={Theme.colors.textPrimary} accent={Theme.colors.primary} />}
            />
            {unread ? <View style={styles.bellDot} pointerEvents="none" /> : null}
          </View>
          <Button
            variant="tertiary"
            size="sm"
            iconOnly
            onPress={() => router.push('/settings' as Href)}
            accessibilityLabel="Settings"
            icon={<BrandIcon name="settings" size={22} color={Theme.colors.textPrimary} accent={Theme.colors.primary} />}
          />
          {isGuest && roomy ? (
            <Button variant="tertiary" size="sm" title="Sign up" onPress={() => router.push('/signup' as Href)} />
          ) : null}
          <Pressable
            onPress={() => router.push('/profile' as Href)}
            role="link"
            accessibilityLabel="Your profile"
            style={(s: PressState) => [styles.avatar, s.hovered && styles.avatarHover]}
          >
            <Avatar size={38} />
          </Pressable>
          <Button
            title="Log today"
            onPress={() => router.push('/check-in' as Href)}
            icon={<BrandIcon name="checkIn" size={20} color={Theme.colors.onPrimary} accent={Theme.colors.onPrimary} />}
          />
        </View>
      </View>
    </View>
  );
}

const styles = createStyles(() => ({
  bar: {
    width: '100%',
    backgroundColor: Theme.colors.cream,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.cardBorderLight,
    zIndex: 10,
  },
  inner: {
    width: '100%',
    maxWidth: 1200,
    alignSelf: 'center',
    paddingHorizontal: Theme.space.xl,
    height: 76,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: Theme.space.xs, minHeight: Theme.touch },
  logo: { width: 36, height: 36 },
  wordmark: { fontFamily: Theme.fonts.serif, fontSize: 26, lineHeight: 32, color: Theme.colors.plumInk, fontWeight: '600' },
  links: { flexDirection: 'row', alignItems: 'center', gap: Theme.space.xxs },
  link: { minHeight: Theme.touch, justifyContent: 'center', borderRadius: Theme.radius.md },
  linkInner: { alignItems: 'center', minHeight: Theme.touch, justifyContent: 'center', paddingHorizontal: 7, paddingTop: 6, borderRadius: Theme.radius.md },
  linkInnerTight: { paddingHorizontal: 6 },
  linkLabel: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  linkHover: { backgroundColor: Theme.colors.blush },
  linkText: { fontSize: 15, lineHeight: 20, fontWeight: '600', color: Theme.colors.textSecondary },
  linkTextOn: { color: Theme.colors.plumInk, fontWeight: '700' },
  linkTextHover: { color: Theme.colors.primaryDark },
  underline: { marginTop: 4, height: 3, width: 20, borderRadius: 2, backgroundColor: 'transparent' },
  underlineOn: { backgroundColor: Theme.colors.primary },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: Theme.colors.primaryLight,
  },
  bellDot: { position: 'absolute', top: 10, right: 10, width: 9, height: 9, borderRadius: 5, backgroundColor: Theme.colors.primary, borderWidth: 2, borderColor: Theme.colors.cream },
  avatarHover: { borderColor: Theme.colors.archPink },
  avatarText: { color: Theme.colors.onPrimary, fontSize: 16, fontWeight: '800' },
}));
