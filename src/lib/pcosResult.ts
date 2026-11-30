// PCOS check-in → a result she can read: how strong her signs are this time,
// whether they are better or worse than last time, what each one means and
// what to do next. Pure (no React), so it is unit-tested.
import type { PcosCheckin, SignLevel, Told } from '@/store/usePcosStore';

export type PcosLevel = 'none' | 'mild' | 'moderate' | 'strong';
export type PcosTrend = 'first' | 'better' | 'same' | 'worse';
export type PcosSignId = 'bodyHair' | 'acne' | 'hairThinning' | 'darkPatches';

export const SIGN_WORDS = ['None', 'Mild', 'Moderate', 'A lot'] as const;

const SIGN_NAMES: Record<PcosSignId, string> = {
  bodyHair: 'Extra facial or body hair',
  acne: 'Acne',
  hairThinning: 'Hair thinning',
  darkPatches: 'Dark skin patches',
};

/** What each sign can mean, and one thing that helps. */
const SIGN_TIPS: Record<PcosSignId, string> = {
  bodyHair:
    'Extra hair is the clearest sign of higher male-type hormones (androgens). A blood test for testosterone can check this. Threading, waxing or laser are safe; some medicines also slow growth.',
  acne:
    'Hormonal acne often sits on the jaw and chin. Wash twice a day with a gentle face wash and do not pick. A dermatologist can help if it is not settling.',
  hairThinning:
    'Thinning on top can come from hormones, but also from low iron or thyroid problems. Ask for iron (ferritin) and thyroid (TSH) tests too.',
  darkPatches:
    'Dark, velvety patches can mean the body is not using insulin well. A fasting sugar or HbA1c test checks this. Daily movement and fewer sugary drinks help most.',
};

export interface PcosSignResult {
  id: PcosSignId;
  label: string;
  level: SignLevel;
  word: string;
  /** Compared with the last check-in. */
  change: 'new' | 'better' | 'same' | 'worse';
  tip: string;
}

export interface PcosResult {
  /** 0–12: the four signs added up. */
  score: number;
  level: PcosLevel;
  title: string;
  summary: string;
  trend: PcosTrend;
  trendText: string;
  /** Signs she noted (none = left out), strongest first. */
  signs: PcosSignResult[];
  notes: string[];
  doctor: 'soon' | 'routine' | 'none';
  doctorText: string;
}

export interface PcosResultContext {
  /** Her saved cycles look irregular (the "cycles" criterion is a yes). */
  irregular: boolean;
  diagnosed: Told;
  /** Active minutes this week (Fitness). */
  weekMinutes?: number;
}

const IDS: PcosSignId[] = ['bodyHair', 'acne', 'hairThinning', 'darkPatches'];

export const pcosScore = (c: Pick<PcosCheckin, PcosSignId>) => IDS.reduce((sum, id) => sum + (c[id] ?? 0), 0);

export function pcosLevel(c: Pick<PcosCheckin, PcosSignId>): PcosLevel {
  const score = pcosScore(c);
  const alot = IDS.filter((id) => c[id] === 3).length;
  if (score === 0) return 'none';
  if (score >= 7 || alot >= 2) return 'strong';
  if (score >= 4 || alot === 1) return 'moderate';
  return 'mild';
}

export const PCOS_LEVEL_WORDS: Record<PcosLevel, string> = {
  none: 'No signs',
  mild: 'Mild signs',
  moderate: 'Moderate signs',
  strong: 'Strong signs',
};

export function pcosResult(current: Pick<PcosCheckin, PcosSignId | 'waistCm'>, previous: Pick<PcosCheckin, PcosSignId> | undefined, ctx: PcosResultContext): PcosResult {
  const score = pcosScore(current);
  const level = pcosLevel(current);

  // Trend: two or more steps in total counts as a real change.
  let trend: PcosTrend = 'first';
  let trendText = 'This is your first check-in. Do one each month to see how things change.';
  if (previous) {
    const diff = score - pcosScore(previous);
    trend = diff <= -2 ? 'better' : diff >= 2 ? 'worse' : 'same';
    trendText =
      trend === 'better'
        ? 'Better than last time — whatever you are doing is helping.'
        : trend === 'worse'
          ? 'More signs than last time. Worth keeping an eye on, and mentioning to a doctor.'
          : 'About the same as last time.';
  }

  const signs: PcosSignResult[] = IDS.filter((id) => current[id] > 0)
    .map((id) => {
      const before = previous?.[id];
      const change: PcosSignResult['change'] =
        before === undefined || before === 0 ? 'new' : current[id] < before ? 'better' : current[id] > before ? 'worse' : 'same';
      return { id, label: SIGN_NAMES[id], level: current[id], word: SIGN_WORDS[current[id]], change, tip: SIGN_TIPS[id] };
    })
    .sort((a, b) => b.level - a.level);

  const notes: string[] = [];
  if (current.waistCm && current.waistCm >= 80) {
    notes.push('A waist of 80 cm or more raises the chance of insulin resistance. Losing even a little (5%) of body weight often makes periods more regular.');
  }
  if (ctx.irregular) notes.push('Your saved periods are irregular too. Irregular periods plus these signs are what doctors look for in PCOS.');
  if (ctx.weekMinutes !== undefined && score > 0) {
    notes.push(
      ctx.weekMinutes >= 150
        ? `You moved ${ctx.weekMinutes} minutes this week — great, that helps hormones and insulin.`
        : `You moved ${ctx.weekMinutes} of 150 minutes this week. A brisk 20-minute walk a day gets you there.`
    );
  }

  const strongBodyHair = current.bodyHair >= 2;
  let doctor: PcosResult['doctor'] = 'none';
  let doctorText = 'Nothing to worry about right now. Keep doing a check-in each month.';
  if (ctx.diagnosed === 'yes') {
    doctor = 'routine';
    doctorText = 'Show this result at your next PCOS check-up so your doctor sees how you are doing.';
  } else if ((ctx.irregular && score > 0) || level === 'strong' || (strongBodyHair && trend === 'worse')) {
    doctor = 'soon';
    doctorText = 'Please see a gynaecologist in the next few weeks. A blood test and sometimes a scan can confirm or rule out PCOS.';
  } else if (level === 'moderate' || strongBodyHair) {
    doctor = 'routine';
    doctorText = 'Mention these signs at your next doctor visit, or sooner if they get worse.';
  }

  const title = PCOS_LEVEL_WORDS[level];
  const summary =
    level === 'none'
      ? 'You did not note any skin or hair signs this time.'
      : level === 'mild'
        ? 'A few mild signs. Many women have these without PCOS.'
        : level === 'moderate'
          ? 'Some clear signs. They are worth checking with a doctor, especially if your periods are irregular.'
          : 'Several strong signs. Please talk to a doctor — PCOS is common and very treatable.';

  return { score, level, title, summary, trend, trendText, signs, notes, doctor, doctorText };
}
