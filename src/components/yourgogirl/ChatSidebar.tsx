import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ChevronRight, Phone, Stethoscope } from 'lucide-react-native';
import { Theme, createStyles, themed } from '@/constants/theme';
import { Button } from '@/components/ds';
import type { PressState } from '@/components/ds/interaction';
import { QUICK_PROMPT_TOPICS, QUICK_TOPIC_GROUPS, displayQuestion, quickTopicLabel } from '@/lib/yourGoGirlEngine';
import { QUICK_GROUP_LABELS } from '@/lib/yourGoGirlLang';
import { callNumber, CRISIS_LINES } from '@/lib/openExternal';
import { ROUTES } from '@/lib/routes';
import type { ChatLanguage } from '@/types';

/**
 * Desktop website only: the right-hand column next to the YourGoGirl chat —
 * suggested questions (same topics as the phone's starter cards) and when
 * to see a doctor. Copy follows the chat's language.
 */
const COPY: Record<ChatLanguage, { ask: string; doctorTitle: string; flags: string[]; report: string; now: string; nowBody: string; call: string }> = {
  en: {
    ask: 'Suggested questions',
    doctorTitle: 'When to see a doctor',
    flags: [
      'No period for 3 months (and you are not pregnant)',
      'Soaking a pad every 1–2 hours, or bleeding for more than 7 days',
      'Bleeding between periods or after sex',
      'Pain that stops your day or does not ease with painkillers',
      'Fever with tummy pain, unusual discharge or a rash — go today',
    ],
    report: 'Open doctor report',
    now: 'Need to talk to someone now?',
    nowBody: 'Tele-MANAS is free, confidential and open 24×7.',
    call: 'Call 14416',
  },
  hinglish: {
    ask: 'Yeh pooch sakti ho',
    doctorTitle: 'Doctor ko kab dikhayein',
    flags: [
      '3 mahine se period nahi aaya (aur pregnant nahi ho)',
      'Har 1–2 ghante mein pad bhar jaata hai, ya 7 din se zyada bleeding',
      'Periods ke beech ya sex ke baad bleeding',
      'Itna dard ki din ruk jaaye, ya painkiller se aaram na mile',
      'Bukhaar ke saath pet dard, ajeeb discharge ya rash — aaj hi dikhayein',
    ],
    report: 'Doctor report kholo',
    now: 'Abhi kisi se baat karni hai?',
    nowBody: 'Tele-MANAS free hai, confidential hai aur 24×7 khula hai.',
    call: '14416 par call karo',
  },
  hi: {
    ask: 'ये पूछ सकती हैं',
    doctorTitle: 'डॉक्टर को कब दिखाएँ',
    flags: [
      '3 महीने से पीरियड नहीं आया (और आप प्रेग्नेंट नहीं हैं)',
      'हर 1–2 घंटे में पैड भर जाता है, या 7 दिन से ज़्यादा ब्लीडिंग',
      'पीरियड्स के बीच में या सेक्स के बाद ब्लीडिंग',
      'इतना दर्द कि दिन रुक जाए, या पेनकिलर से आराम न मिले',
      'बुखार के साथ पेट दर्द, असामान्य डिस्चार्ज या रैश — आज ही दिखाएँ',
    ],
    report: 'डॉक्टर रिपोर्ट खोलें',
    now: 'अभी किसी से बात करनी है?',
    nowBody: 'Tele-MANAS मुफ़्त, गोपनीय और 24×7 खुला है।',
    call: '14416 पर कॉल करें',
  },
};

export function ChatSidebar({ lang, busy, onAsk }: { lang: ChatLanguage; busy: boolean; onAsk: (shown: string, query: string) => void }) {
  const c = COPY[lang];
  return (
    <ScrollView style={styles.colScroll} contentContainerStyle={styles.col} showsVerticalScrollIndicator={false} role="complementary" aria-label={c.ask}>
      <View style={styles.card}>
        <Text style={styles.title} role="heading" aria-level={2}>
          {c.ask}
        </Text>
        {QUICK_TOPIC_GROUPS.map((g) => (
          <View key={g} style={styles.group}>
            {g === 'popular' ? null : (
              <Text style={styles.groupLabel} role="heading" aria-level={3}>
                {QUICK_GROUP_LABELS[g][lang]}
              </Text>
            )}
            <View style={styles.list}>
              {QUICK_PROMPT_TOPICS.filter((t) => (t.group ?? 'popular') === g).map((t) => (
                <Pressable
                  key={t.id}
                  disabled={busy}
                  onPress={() => onAsk(displayQuestion(t.prompt, lang), t.prompt)}
                  accessibilityRole="button"
                  accessibilityLabel={quickTopicLabel(t, lang)}
                  accessibilityState={{ disabled: busy }}
                  style={styles.hit}
                >
                  {(s: PressState) => (
                    <View style={[styles.row, s.hovered && !busy && styles.rowHover, s.pressed && styles.rowPressed, busy && styles.rowBusy]}>
                      <Text style={styles.emoji} aria-hidden>
                        {t.emoji}
                      </Text>
                      <Text style={styles.rowText}>{quickTopicLabel(t, lang)}</Text>
                      <ChevronRight size={18} color={Theme.colors.textTertiary} />
                    </View>
                  )}
                </Pressable>
              ))}
            </View>
          </View>
        ))}
      </View>

      <View style={[styles.card, styles.doctor]}>
        <View style={styles.doctorHead}>
          <Stethoscope size={20} color={themed('#9A5A2E')} />
          <Text style={[styles.title, styles.doctorTitle]} role="heading" aria-level={2}>
            {c.doctorTitle}
          </Text>
        </View>
        {c.flags.map((f) => (
          <View key={f} style={styles.flagRow}>
            <View style={styles.flagDot} />
            <Text style={styles.flagText}>{f}</Text>
          </View>
        ))}
        <Button variant="secondary" size="sm" title={c.report} onPress={() => router.push(ROUTES.report)} style={styles.flagBtn} />
      </View>

      <View style={styles.card}>
        <Text style={styles.title} role="heading" aria-level={2}>
          {c.now}
        </Text>
        <Text style={styles.body}>{c.nowBody}</Text>
        <Button
          size="sm"
          title={c.call}
          onPress={() => callNumber(CRISIS_LINES.teleManas.number, CRISIS_LINES.teleManas.label)}
          icon={<Phone size={16} color={Theme.colors.onPrimary} />}
          style={styles.flagBtn}
        />
      </View>
    </ScrollView>
  );
}

const styles = createStyles(() => ({
  group: { gap: 4 },
  groupLabel: { fontSize: 13, fontWeight: '800', letterSpacing: 0.4, color: Theme.colors.textSecondary, marginTop: 12, marginBottom: 2 },
  colScroll: { width: 340, flexGrow: 0, alignSelf: 'stretch' },
  col: { gap: Theme.space.md, paddingBottom: Theme.space.md },
  card: {
    backgroundColor: Theme.colors.card,
    borderRadius: Theme.radius.xl,
    borderWidth: 1,
    borderColor: Theme.colors.cardBorder,
    padding: Theme.space.md,
    gap: Theme.space.xs,
  },
  title: { ...Theme.type.title, color: Theme.colors.plumInk, fontFamily: Theme.fonts.serif, fontWeight: '600' },
  list: { gap: 2, marginTop: Theme.space.xxs },
  hit: { borderRadius: Theme.radius.md },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Theme.space.sm,
    minHeight: 44,
    paddingHorizontal: Theme.space.sm,
    borderRadius: Theme.radius.md,
  },
  rowHover: { backgroundColor: Theme.colors.blush },
  rowPressed: { backgroundColor: Theme.colors.primaryLight },
  rowBusy: { opacity: 0.6 },
  emoji: { fontSize: 18, width: 24, textAlign: 'center' },
  rowText: { ...Theme.type.body, flex: 1, fontWeight: '600', color: Theme.colors.textPrimary },
  doctor: { backgroundColor: themed('#FFF6EE'), borderColor: themed('#F1D9C4') },
  doctorHead: { flexDirection: 'row', alignItems: 'center', gap: Theme.space.xs },
  doctorTitle: { flex: 1 },
  flagRow: { flexDirection: 'row', gap: Theme.space.xs, alignItems: 'flex-start' },
  flagDot: { width: 6, height: 6, borderRadius: 3, marginTop: 9, backgroundColor: themed('#9A5A2E') },
  flagText: { ...Theme.type.body, flex: 1, color: Theme.colors.textPrimary },
  body: { ...Theme.type.body, color: Theme.colors.textSecondary },
  flagBtn: { alignSelf: 'flex-start', marginTop: Theme.space.xs },
}));
