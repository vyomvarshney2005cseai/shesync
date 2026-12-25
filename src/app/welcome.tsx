import React, { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Redirect, router } from 'expo-router';
import { ArrowRight, BookOpen, Dumbbell, Flower2, Heart, LogIn, UserPlus } from 'lucide-react-native';
import { useAppStore } from '@/store/useAppStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useStoresHydrated } from '@/store/hydration';
import { reduceMotionNow, useReduceMotion } from '@/lib/motion';
import { Theme, createStyles, themed } from '@/constants/theme';
import { Button, ScreenSkeleton } from '@/components/ds';
import { DownloadApk } from '@/components/common/DownloadApkButton';
import { WelcomeHero } from '@/components/art/WelcomeArt';
import { useBreakpoint, useViewportDimensions } from '@/hooks/useBreakpoint';

/** Three real app screens, one promise each (shown once, on a new phone). */
const SLIDES = [
  {
    image: require('@/../assets/images/welcome-1.jpg'),
    title: 'Know what’s coming',
    text: 'Your next period, energy and mood — a few days ahead, worked out from your own logs.',
  },
  {
    image: require('@/../assets/images/welcome-2.jpg'),
    title: 'Ask anything, in your language',
    text: 'Periods, pain, mood or exams — in English, Hinglish or हिन्दी. It tells you clearly when to see a doctor.',
  },
  {
    image: require('@/../assets/images/welcome-3.jpg'),
    title: 'Private by default',
    text: 'Lock it with a PIN or Face ID, and use it without an account — your data stays on your phone.',
  },
];

/** What Unnmegh helps with — small decorative pills under the title. */
const CHIPS = [
  { label: 'Periods', Icon: Flower2, color: '#B8467A', bg: '#FDE1EC' },
  { label: 'Mood', Icon: Heart, color: '#6E55B5', bg: '#EEE7FB' },
  { label: 'Study', Icon: BookOpen, color: '#A9622F', bg: '#FDE9DA' },
  { label: 'Fitness', Icon: Dumbbell, color: '#2F7F6E', bg: '#DFF2EC' },
];

const PAGE_BG = '#FFEBF2';
const MAX_WIDTH = 440;
const NATIVE_DRIVER = Platform.OS !== 'web';

export default function WelcomeScreen() {
  const hydrated = useStoresHydrated();
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const isAssessmentCompleted = useAppStore((s) => s.isAssessmentCompleted);
  const welcomeSeen = useSettingsStore((s) => s.welcomeSeen);
  const setWelcomeSeen = useSettingsStore((s) => s.setWelcomeSeen);
  const { width: windowWidth, height: windowHeight } = useViewportDimensions();
  const pageWidth = Math.min(windowWidth, MAX_WIDTH);

  const [index, setIndex] = useState(0);
  const scroller = React.useRef<React.ElementRef<typeof ScrollView>>(null);

  if (!hydrated) return <ScreenSkeleton label="Loading" />;
  if (isAuthenticated) {
    return <Redirect href={isAssessmentCompleted ? '/(tabs)' : '/assessment'} />;
  }

  if (welcomeSeen) return <StartPanel pageWidth={pageWidth} windowHeight={windowHeight} />;

  // First visit on this phone: the 3 slides, then the start panel.
  const finishTour = () => setWelcomeSeen(true);

  const goTo = (i: number) => {
    setIndex(i);
    scroller.current?.scrollTo({ x: i * pageWidth, animated: !reduceMotionNow() });
  };

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / pageWidth);
    if (i !== index) setIndex(Math.max(0, Math.min(SLIDES.length - 1, i)));
  };

  const last = index === SLIDES.length - 1;
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={[styles.column, { width: pageWidth }]}>
        <View style={styles.topBar}>
          <View style={styles.brandRow}>
            <Image source={require('@/../assets/images/logo.png')} style={styles.logo} resizeMode="contain" />
            <Text style={styles.brand}>Unnmegh</Text>
          </View>
          <Button variant="tertiary" size="sm" title="Skip" onPress={finishTour} accessibilityLabel="Skip the tour" testID="tour-skip" />
        </View>

        <ScrollView
          ref={scroller}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={onScrollEnd}
          onScrollEndDrag={onScrollEnd}
          scrollEventThrottle={16}
          style={{ flex: 1 }}
        >
          {SLIDES.map((s, i) => (
            <View key={i} style={[styles.slide, { width: pageWidth }]} accessibilityLabel={`${i + 1} of ${SLIDES.length}. ${s.title}. ${s.text}`}>
              <View style={styles.phone}>
                <Image source={s.image} style={styles.phoneImage} resizeMode="cover" accessibilityIgnoresInvertColors />
              </View>
              <Text style={styles.slideTitle}>{s.title}</Text>
              <Text style={styles.slideText}>{s.text}</Text>
            </View>
          ))}
        </ScrollView>

        <View style={styles.bottom}>
          <View style={styles.dots}>
            {SLIDES.map((_, i) => (
              <Pressable key={i} onPress={() => goTo(i)} style={styles.dotHit} accessibilityRole="button" accessibilityLabel={`Slide ${i + 1} of ${SLIDES.length}`} accessibilityState={{ selected: i === index }}>
                <View style={[styles.dot, i === index && styles.dotOn]} />
              </Pressable>
            ))}
          </View>
          <Button
            variant="primary"
            title={last ? 'Get started' : 'Next'}
            onPress={() => (last ? finishTour() : goTo(index + 1))}
            iconRight={<ArrowRight size={20} color={Theme.colors.onPrimary} />}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

/** The start panel: illustrated hero, Log in, Create an account, and a small guest link. */
function StartPanel({ pageWidth, windowHeight }: { pageWidth: number; windowHeight: number }) {
  const startGuest = useAppStore((s) => s.startGuest);
  const setWelcomeSeen = useSettingsStore((s) => s.setWelcomeSeen);
  const still = useReduceMotion();
  // On laptops the illustrated left half already shows the women.
  const desktop = useBreakpoint() === 'desktop';
  const [appear] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (still) {
      appear.setValue(1);
      return;
    }
    Animated.timing(appear, { toValue: 1, duration: 520, delay: 120, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE_DRIVER }).start();
  }, [still, appear]);

  // Smaller art on short screens so the buttons stay in view.
  const heroWidth = Math.min(pageWidth - 28, 380, Math.max(250, (windowHeight - 420) * 1.24));
  const rise = appear.interpolate({ inputRange: [0, 1], outputRange: [14, 0] });

  const tryWithoutAccount = () => {
    setWelcomeSeen(true);
    startGuest();
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={[styles.startContent, { width: pageWidth }]} bounces={false} showsVerticalScrollIndicator={false}>
        {desktop ? null : <WelcomeHero width={heroWidth} pageColor={themed(PAGE_BG)} mistColor={themed('#FFFFFF')} />}

        <View style={[styles.badge, desktop && styles.badgeDesktop]}>
          <Image source={require('@/../assets/images/logo.png')} style={styles.badgeLogo} resizeMode="contain" accessibilityIgnoresInvertColors />
        </View>

        <Animated.View style={[styles.startBody, { opacity: appear, transform: [{ translateY: rise }] }]}>
          <Text style={styles.startTitle} accessibilityRole="header">
            Welcome to <Text style={styles.brandWord}>Unnmegh</Text>
          </Text>
          <Text style={styles.startSub}>Your period & wellbeing companion</Text>

          <View style={styles.chips} accessible accessibilityLabel="Periods, mood, study and fitness">
            {CHIPS.map(({ label, Icon, color, bg }) => (
              <View key={label} style={[styles.chip, { backgroundColor: themed(bg) }]}>
                <Icon size={13} color={themed(color)} strokeWidth={2.4} />
                <Text style={[styles.chipText, { color: themed(color) }]}>{label}</Text>
              </View>
            ))}
          </View>

          <Button
            variant="primary"
            title="Log in"
            onPress={() => router.push('/login')}
            icon={<LogIn size={20} color={Theme.colors.onPrimary} />}
            style={styles.loginBtn}
            testID="welcome-login"
          />

          <Button
            variant="secondary"
            title="Create an account"
            onPress={() => router.push('/signup')}
            icon={<UserPlus size={20} color={Theme.colors.textPrimary} />}
            style={styles.signupBtn}
            testID="welcome-signup"
          />

          <Pressable
            style={styles.guestRow}
            onPress={tryWithoutAccount}
            accessibilityRole="button"
            accessibilityLabel="Try without an account. Everything stays on this phone."
            testID="try-without-account"
          >
            <Text style={styles.guestText}>
              Just looking? <Text style={styles.guestLink}>Try without an account</Text>
            </Text>
            <ArrowRight size={14} color={Theme.colors.primaryDark} />
          </Pressable>

          <DownloadApk variant="button" style={styles.apkBtn} testID="welcome-download-apk" />
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = createStyles(() => ({
  safeArea: { flex: 1, backgroundColor: PAGE_BG, alignItems: 'center' },
  column: { flex: 1, alignSelf: 'center' },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 12 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logo: { width: 30, height: 30, borderRadius: 8 },
  brand: { fontSize: 18, fontWeight: '800', color: Theme.colors.textPrimary, letterSpacing: -0.3 },
  slide: { alignItems: 'center', paddingHorizontal: 28, paddingTop: 8 },
  phone: {
    width: '78%',
    maxWidth: 300,
    aspectRatio: 0.62,
    borderRadius: 24,
    borderWidth: 6,
    borderColor: '#2A2238',
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
  phoneImage: { width: '100%', height: '100%' },
  slideTitle: { fontSize: 24, fontWeight: '900', color: '#1F1530', textAlign: 'center', marginTop: 24, letterSpacing: -0.5 },
  slideText: { fontSize: 16, lineHeight: 20, color: '#4B4358', textAlign: 'center', marginTop: 8 },
  bottom: { paddingHorizontal: 24, paddingBottom: 16, paddingTop: 8, gap: 16 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dotHit: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(70, 55, 90, 0.25)' },
  dotOn: { width: 26, backgroundColor: '#1F1530' },

  // Start panel
  startContent: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 14, paddingTop: 12, paddingBottom: 20, alignSelf: 'center' },
  badge: {
    width: 64,
    height: 64,
    borderRadius: 20,
    marginTop: -34,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: PAGE_BG,
  },
  badgeDesktop: { marginTop: 0 },
  badgeLogo: { width: 46, height: 46, borderRadius: 12 },
  startBody: { width: '100%', paddingHorizontal: 4, alignItems: 'center' },
  startTitle: { fontSize: 28, fontWeight: '900', color: '#1F1530', marginTop: 12, letterSpacing: -0.6, textAlign: 'center' },
  brandWord: { color: Theme.colors.primary },
  startSub: { fontSize: 15, color: '#4B4358', marginTop: 4, textAlign: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, marginTop: 16 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 6, borderRadius: 999 },
  chipText: { fontSize: 12, fontWeight: '800' },
  loginBtn: { alignSelf: 'stretch', marginTop: 22 },
  signupBtn: { alignSelf: 'stretch', marginTop: 12 },
  guestRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, marginTop: 10, minHeight: 44, paddingHorizontal: 8 },
  apkBtn: { alignSelf: 'stretch', marginTop: 8 },
  guestText: { fontSize: 14, color: Theme.colors.textSecondary },
  guestLink: { fontWeight: '700', color: Theme.colors.primaryDark, textDecorationLine: 'underline' },
}));
