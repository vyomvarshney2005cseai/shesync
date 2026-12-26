import React from 'react';
import { View, ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Header } from '@/components/common/Header';
import { StrainGauge } from '@/components/home/StrainGauge';
import { BiometricScroll } from '@/components/home/BiometricScroll';
import { QuickActionGrid, type QuickActionId } from '@/components/home/QuickActionGrid';
import { CyclePredictionBanner } from '@/components/home/CyclePredictionBanner';
import { QuickSquares } from '@/components/home/QuickSquares';
import { FeatureSquares } from '@/components/home/FeatureSquares';
import { ReferralStatusCard } from '@/components/home/ReferralStatusCard';
import { MythBusterCard } from '@/components/home/MythBusterCard';
import { TodaysPlateCard } from '@/components/home/TodaysPlateCard';
import { FocusAreasCard } from '@/components/home/FocusAreasCard';
import { GuestBackupCard } from '@/components/home/GuestBackupCard';
import { OfflineDataCard } from '@/components/home/OfflineDataCard';
import { DownloadApk } from '@/components/common/DownloadApkButton';
import { FeedbackCard } from '@/components/common/FeedbackCard';
import { CardBoundary } from '@/components/errors/FriendlyError';
import { router } from 'expo-router';
import { useAppStore } from '@/store/useAppStore';
import { AdaptiveBackground } from '@/components/common/AdaptiveBackground';
import { timeOfDayGreeting } from '@/lib/dates';
import { Theme, createStyles } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { DesktopHome } from '@/components/desktop/home/DesktopHome';
import { TwoColumn } from '@/components/common/TwoColumn';

const QUICK_ROUTES = {
  mood: '/log-mood',
  pain: '/log-pain',
  flow: '/log-flow',
  cycle: '/log-cycle',
  voice: '/voice-journal',
} as const;

export default function HomeScreen() {
  const biometrics = useAppStore((s) => s.biometrics);
  const cycle = useAppStore((s) => s.cycle);
  const userName = useAppStore((s) => s.userName);
  const isSynced = useAppStore((s) => !!s.syncCompletedAt);
  const firstName = (userName || '').trim().split(' ')[0];
  const bp = useBreakpoint();

  const handleQuickAction = (id: QuickActionId) => router.push(QUICK_ROUTES[id]);

  // Desktop websites (≥ 960px) get the landing-page style home.
  if (bp === 'desktop') return <DesktopHome />;
  const tablet = bp === 'tablet';

  return (
    <AdaptiveBackground>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          style={styles.scrollWrapper}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.centeredWrapper, tablet && styles.tabletWrapper]}>
            <Header
              title={firstName ? `${timeOfDayGreeting()}, ${firstName}` : timeOfDayGreeting()}
              subtitle={isSynced ? cycle.label : 'Let’s set up Unnmegh for you'}
            />

            {isSynced ? (
              // ─── Synced: the full dashboard ───
              // Each card has its own error boundary: one broken card never blanks Home.
              <>
                {/* Tablets: the same cards in two columns. */}
                <TwoColumn columns={tablet ? 2 : 1}>
                  <CardBoundary><QuickSquares /></CardBoundary>
                  <CardBoundary><StrainGauge score={biometrics.strainScore} level={biometrics.strainLevel} /></CardBoundary>
                  <CardBoundary><BiometricScroll biometrics={biometrics} cycle={cycle} /></CardBoundary>
                  <CardBoundary><ReferralStatusCard /></CardBoundary>
                  <CardBoundary><CyclePredictionBanner /></CardBoundary>
                  <CardBoundary><QuickActionGrid onAction={handleQuickAction} /></CardBoundary>
                  <CardBoundary><FocusAreasCard /></CardBoundary>
                  <CardBoundary><TodaysPlateCard /></CardBoundary>
                  <CardBoundary><MythBusterCard /></CardBoundary>
                </TwoColumn>
                <View style={styles.sectionHead}>
                  <Text style={styles.sectionTitle}>Explore Unnmegh</Text>
                </View>
                <CardBoundary><FeatureSquares /></CardBoundary>
                <CardBoundary><OfflineDataCard /></CardBoundary>
                <CardBoundary><DownloadApk variant="card" testID="home-download-apk" /></CardBoundary>
                <CardBoundary><FeedbackCard /></CardBoundary>
                <CardBoundary><GuestBackupCard /></CardBoundary>
              </>
            ) : (
              // ─── First run: Details for Sync + feature squares ───
              <>
                <TwoColumn columns={tablet ? 2 : 1}>
                  <CardBoundary><QuickSquares /></CardBoundary>
                  <CardBoundary><MythBusterCard /></CardBoundary>
                  <CardBoundary><TodaysPlateCard /></CardBoundary>
                </TwoColumn>
                <View style={styles.sectionHead}>
                  <Text style={styles.sectionTitle}>Explore Unnmegh</Text>
                </View>
                <CardBoundary><FeatureSquares /></CardBoundary>
                <CardBoundary><OfflineDataCard /></CardBoundary>
                <CardBoundary><DownloadApk variant="card" testID="home-download-apk" /></CardBoundary>
                <CardBoundary><FeedbackCard /></CardBoundary>
                <CardBoundary><GuestBackupCard /></CardBoundary>
              </>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </AdaptiveBackground>
  );
}

const styles = createStyles(() => ({
  safeArea: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  scrollWrapper: {
    flex: 1,
    width: '100%',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 100,
  },
  centeredWrapper: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
  tabletWrapper: { maxWidth: 940 },
  sectionHead: {
    paddingHorizontal: Theme.space.md,
    marginTop: Theme.space.lg,
    marginBottom: Theme.space.sm,
  },
  sectionTitle: {
    ...Theme.type.title,
    color: Theme.colors.textPrimary,
  },
}));
