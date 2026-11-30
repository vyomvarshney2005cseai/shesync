import { AdaptiveBackground } from '@/components/common/AdaptiveBackground';
import { Header } from '@/components/common/Header';
import { AdaptationHistory } from '@/components/move/AdaptationHistory';
import { AdaptiveWorkoutCard } from '@/components/move/AdaptiveWorkoutCard';
import { InterventionBanner } from '@/components/move/InterventionBanner';
import { useReduceMotion } from '@/lib/motion';
import { Theme, createStyles } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { X } from 'lucide-react-native';
import { Modal, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useTodayPlan } from '@/hooks/useTodayPlan';
import { WellnessHub } from '@/components/common/WellnessHub';
import { Button } from '@/components/ds';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { DesktopSplitPage } from '@/components/desktop/DesktopSplitPage';
import { VideoSection } from '@/components/common/VideoSection';
import { FITNESS_SEARCHES, FITNESS_VIDEOS, FITNESS_VIDEO_CATEGORIES } from '@/constants/wellnessVideos';

export default function MoveScreen() {
  const reduceMotion = useReduceMotion();
  const plan = useTodayPlan();
  const todayWorkout = plan.card;
  const strainScore = useAppStore((s) => s.biometrics.strainScore);
  const cycleLabel = useAppStore((s) => s.cycle.label);
  const workoutHistory = useAppStore((s) => s.workoutHistory);
  const showBiologicalReasoning = useAppStore((s) => s.showBiologicalReasoning);
  const toggleBiologicalReasoning = useAppStore((s) => s.toggleBiologicalReasoning);
  const bp = useBreakpoint();

  const startWorkout = () => router.push(`/fitness/workout/${plan.workout.id}`);

  // Why this session (and why it changed on a hard day).
  const reasonModal = (
    <Modal
      visible={showBiologicalReasoning}
      animationType={reduceMotion ? 'none' : 'slide'}
      presentationStyle="pageSheet"
      onRequestClose={toggleBiologicalReasoning}
    >
      <SafeAreaView style={styles.modalSafe}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Why this session</Text>
          <Button variant="secondary" size="sm" iconOnly onPress={toggleBiologicalReasoning} accessibilityLabel="Close" icon={<X size={20} color={Theme.colors.textPrimary} />} style={styles.closeBtn} />
        </View>
        <ScrollView contentContainerStyle={styles.modalContent}>
          <View style={styles.reasonSection}>
            <Text style={styles.reasonLabel}>
              {plan.isOverride ? 'WHY YOUR WORKOUT WAS CHANGED' : 'WHY THIS SESSION TODAY'}
            </Text>
            <Text style={styles.reasonText}>{todayWorkout.reason}</Text>
          </View>
          <View style={styles.reasonDivider} />
          {plan.isOverride ? (
            <>
              <View style={styles.reasonSection}>
                <Text style={styles.reasonLabel}>ORIGINAL PLAN</Text>
                <Text style={styles.reasonOriginal}>{todayWorkout.overriddenFrom}</Text>
              </View>
              <View style={styles.reasonDivider} />
            </>
          ) : null}
          <View style={styles.reasonSection}>
            <Text style={styles.reasonLabel}>{plan.isOverride ? 'ADAPTED PLAN' : 'TODAY’S SESSION'}</Text>
            <Text style={styles.reasonAdapted}>{todayWorkout.title}</Text>
            <Text style={styles.reasonDesc}>{todayWorkout.description}</Text>
          </View>
          <View style={styles.reasonDivider} />
          <Text style={styles.reasonDesc}>
            Research on matching training to cycle phase is still limited — how you feel today matters more
            than the calendar. Skip or swap any session that does not feel right.
          </Text>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );

  // Desktop website: an illustrated header, today's plan on the left,
  // the strain note and more workouts on the right.
  if (bp === 'desktop') {
    return (
      <>
        <DesktopSplitPage
          eyebrow="Move with your cycle"
          title="Workouts that fit today"
          subtitle="Short sessions matched to your cycle and how you feel. Skip or swap anything that doesn’t feel right."
          art="stretch"
          tone="peach"
          actions={
            <>
              <Button title="Start today’s workout" onPress={startWorkout} />
              <Button variant="secondary" title="Why this session?" onPress={toggleBiologicalReasoning} />
            </>
          }
          left={
            <>
              <AdaptiveWorkoutCard workout={todayWorkout} onStartFlow={startWorkout} onViewReasoning={toggleBiologicalReasoning} />
              <AdaptationHistory history={workoutHistory} />
            </>
          }
          right={
            <>
              <InterventionBanner isOverride={plan.isOverride} strainScore={strainScore} phaseLabel={cycleLabel} note={plan.phaseNote} />
              <WellnessHub only={['fitness']} title="More workouts" />
              <VideoSection title="Workout videos" subtitle="Follow along at home — period-friendly, yoga, walking and gym" videos={FITNESS_VIDEOS} categories={FITNESS_VIDEO_CATEGORIES} searches={FITNESS_SEARCHES} />
            </>
          }
        />
        {reasonModal}
      </>
    );
  }

  return (
    <AdaptiveBackground>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          style={styles.scrollWrapper}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.centeredWrapper}>
            <Header
              title="Move"
              subtitle="Workouts for your cycle"
            />
            <InterventionBanner
              isOverride={plan.isOverride}
              strainScore={strainScore}
              phaseLabel={cycleLabel}
              note={plan.phaseNote}
            />
            <AdaptiveWorkoutCard
              workout={todayWorkout}
              onStartFlow={startWorkout}
              onViewReasoning={toggleBiologicalReasoning}
            />
            <View style={styles.hubWrap}>
              <WellnessHub only={['fitness']} title="More workouts" />
            </View>
            <VideoSection title="Workout videos" subtitle="Follow along at home — period-friendly, yoga, walking and gym" videos={FITNESS_VIDEOS} categories={FITNESS_VIDEO_CATEGORIES} searches={FITNESS_SEARCHES} />
            <AdaptationHistory history={workoutHistory} />
          </View>
        </ScrollView>

        {reasonModal}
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
    paddingTop: 4,
  },
  centeredWrapper: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
  hubWrap: {
    paddingHorizontal: 20,
    marginTop: 16,
  },
  modalSafe: {
    flex: 1,
    backgroundColor: '#FFEBF2',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.cardBorder,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Theme.colors.textPrimary,
  },
  closeBtn: { width: 36 },
  modalContent: {
    padding: 20,
    paddingBottom: 40,
  },
  reasonSection: {
    marginBottom: 4,
  },
  reasonLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: Theme.colors.primary,
    letterSpacing: 1,
    marginBottom: 8,
  },
  reasonText: {
    fontSize: 14,
    lineHeight: 20,
    color: Theme.colors.textPrimary,
    fontWeight: '500',
  },
  reasonOriginal: {
    fontSize: 14,
    fontWeight: '600',
    color: Theme.colors.strainHigh,
    textDecorationLine: 'line-through',
  },
  reasonAdapted: {
    fontSize: 16,
    fontWeight: '800',
    color: Theme.colors.strainOptimal,
    marginBottom: 8,
  },
  reasonDesc: {
    fontSize: 14,
    lineHeight: 20,
    color: Theme.colors.textSecondary,
  },
  reasonDivider: {
    height: 1,
    backgroundColor: Theme.colors.cardBorder,
    marginVertical: 16,
  },
}));
