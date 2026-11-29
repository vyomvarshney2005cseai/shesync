import React from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Header } from '@/components/common/Header';
import { CalibratedScorecard } from '@/components/report/CalibratedScorecard';
import { TrendChart } from '@/components/report/TrendChart';
import { AnomalyCard } from '@/components/report/AnomalyCard';
import { ClinicalExportCTA } from '@/components/report/ClinicalExportCTA';
import { DigestiveCard } from '@/components/report/DigestiveCard';
import { useAppStore } from '@/store/useAppStore';
import { AdaptiveBackground } from '@/components/common/AdaptiveBackground';
import { createStyles } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { DesktopSidebarPage } from '@/components/desktop/DesktopSidebarPage';
import { TwoColumn } from '@/components/common/TwoColumn';

export default function ReportScreen() {
  const clinicalReport = useAppStore((s) => s.clinicalReport);
  const generateClinicalPDF = useAppStore((s) => s.generateClinicalPDF);
  const bp = useBreakpoint();

  const exportCta = (
    <ClinicalExportCTA
      isGenerating={clinicalReport.isGenerating}
      generatedAt={clinicalReport.generatedAt}
      onGenerate={generateClinicalPDF}
    />
  );

  // Desktop website: sidebar of sections + two-column grid.
  if (bp === 'desktop') {
    return (
      <DesktopSidebarPage
        eyebrow="Doctor report"
        art="phone"
        tone="lilac"
        title="Your last 90 days"
        subtitle="Patterns from your own logs, ready to share with your gynaecologist."
        sections={[
          { id: 'overview', label: 'Overview', icon: 'report', node: <CalibratedScorecard /> },
          { id: 'export', label: 'Download PDF', icon: 'exportData', node: exportCta },
          { id: 'trends', label: 'Pain & cycle trend', icon: 'calendar', node: <TrendChart data={clinicalReport.trendData} />, wide: true },
          { id: 'patterns', label: 'Patterns', icon: 'sparkle', node: <AnomalyCard anomalies={clinicalReport.anomalies} /> },
          { id: 'digestive', label: 'Tummy', icon: 'healthCheck', node: <DigestiveCard /> },
        ]}
      />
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
          <View style={[styles.centeredWrapper, bp === 'tablet' && styles.tabletWrapper]}>
            <Header
              title="Doctor Report"
              subtitle="Your last 90 days, ready to share"
            />
            <View style={styles.mainContent}>
              {/* Tablets: two columns of cards. */}
              <TwoColumn columns={bp === 'tablet' ? 2 : 1}>
                <CalibratedScorecard />
                <TrendChart data={clinicalReport.trendData} />
                <AnomalyCard anomalies={clinicalReport.anomalies} />
                <DigestiveCard />
                {exportCta}
              </TwoColumn>
            </View>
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
    paddingTop: 4,
  },
  centeredWrapper: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
  tabletWrapper: { maxWidth: 940 },
  mainContent: {
    paddingHorizontal: 16,
  },
}));
