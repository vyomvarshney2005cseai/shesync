import type { CyclePrediction } from '@/types';
import { addDaysToKey, daysBetweenKeys, parseDateKey, todayKey } from '@/lib/dates';

/**
 * “We expect your period on the 14th because…” — every date Unnmegh predicts,
 * explained in plain words from the numbers the prediction actually used
 * (`prediction.basis`). Written in English and Hindi here, because the
 * sentences carry her own dates and numbers.
 */
export type WhyLang = 'en' | 'hi';

export interface PredictionWhy {
  /** “We expect your next period on Monday, 14 December” */
  headline: string;
  /** One sentence for Home: “…because your last period began on 16 Nov and your cycles are about 28 days.” */
  short: string;
  /** Step-by-step reasons. */
  steps: { label: string; text: string }[];
  /** The sum, e.g. “16 Nov + 28 days = 14 Dec”. */
  sum?: string;
  /** How sure we are, and the likely range. */
  sure: string;
  ovulation: string;
  fertile: string;
  pms: string;
  /** Extra notes: late period, approximate dates, irregular cycles. */
  notes: string[];
}

const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const HI_MONTHS = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
const EN_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const HI_DAYS = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];

/** “14 Dec” / “14 दिसंबर” */
export function dayMonth(key: string, lang: WhyLang): string {
  const d = parseDateKey(key);
  return lang === 'hi' ? `${d.getDate()} ${HI_MONTHS[d.getMonth()]}` : `${d.getDate()} ${EN_MONTHS[d.getMonth()].slice(0, 3)}`;
}

/** “Monday, 14 December” / “सोमवार, 14 दिसंबर” */
export function longDay(key: string, lang: WhyLang): string {
  const d = parseDateKey(key);
  return lang === 'hi'
    ? `${HI_DAYS[d.getDay()]}, ${d.getDate()} ${HI_MONTHS[d.getMonth()]}`
    : `${EN_DAYS[d.getDay()]}, ${d.getDate()} ${EN_MONTHS[d.getMonth()]}`;
}

function list(nums: number[], lang: WhyLang): string {
  if (nums.length === 1) return String(nums[0]);
  const and = lang === 'hi' ? 'और' : 'and';
  return `${nums.slice(0, -1).join(', ')} ${and} ${nums[nums.length - 1]}`;
}

const days = (n: number, lang: WhyLang) => (lang === 'hi' ? `${n} दिन` : `${n} ${n === 1 ? 'day' : 'days'}`);

/** The predicted start date as a date key, the same date the prediction shows. */
export function predictedStartKey(p: CyclePrediction, today = todayKey()): string | null {
  const b = p.basis;
  if (!b) return null;
  if (b.overdue === 'late') return addDaysToKey(b.lastPeriodStart, b.lengthUsed);
  return addDaysToKey(today, Math.max(0, p.daysUntilNextPeriod));
}

export function explainPrediction(p: CyclePrediction | null | undefined, lang: WhyLang = 'en', today = todayKey()): PredictionWhy | null {
  const b = p?.basis;
  if (!p || !b || b.defaults) return null;
  const hi = lang === 'hi';
  const next = predictedStartKey(p, today)!;
  const last = b.lastPeriodStart;
  const len = b.lengthUsed;
  const spread = Math.min(7, Math.max(1, b.spreadDays));
  const ovKey = addDaysToKey(last, b.ovulationDay - 1);
  const fertileFrom = addDaysToKey(ovKey, -5);
  const fertileTo = addDaysToKey(ovKey, 1);
  const pmsFrom = addDaysToKey(ovKey, 2);
  const pmsTo = addDaysToKey(next, -1);
  const lengths = b.lengths.slice(0, 4);

  // ── The cycle length, and where it came from ──
  let lengthText: string;
  if (b.answer) {
    const said = hi
      ? { short: 'पीरियड 24 दिन से पहले आ जाते हैं', long: 'पीरियड 35 दिन या उससे ज़्यादा में आते हैं', irregular: 'पीरियड अनियमित हैं', absent: '3 महीने या उससे ज़्यादा से पीरियड नहीं आया' }[b.answer]
      : { short: 'your periods come sooner than every 24 days', long: 'your periods come every 35 days or more', irregular: 'your periods are irregular', absent: 'you have not had a period for 3 months or more' }[b.answer];
    lengthText = hi
      ? `आपके सेव किए पीरियड से औसत ${days(b.weightedLength, lang)} बनता है, पर चेक-अप में आपने बताया कि ${said}, इसलिए हम ${days(len, lang)} मान रहे हैं।`
      : `Your saved periods average ${days(b.weightedLength, lang)}, but in your check-up you said ${said}, so we use ${days(len, lang)}.`;
  } else if (lengths.length > 1) {
    lengthText = hi
      ? `आपके पिछले ${lengths.length} साइकल ${list(lengths, lang)} दिन के थे। हाल के साइकल को ज़्यादा महत्व देकर हम ${days(len, lang)} मान रहे हैं।`
      : `Your last ${lengths.length} cycles were ${list(lengths, lang)} days long. Recent ones count more, so we use ${days(len, lang)}.`;
  } else {
    lengthText = hi ? `आपका साइकल लगभग ${days(len, lang)} का है।` : `Your cycle is about ${days(len, lang)} long.`;
  }

  const steps: PredictionWhy['steps'] = [
    {
      label: hi ? 'पिछला पीरियड' : 'Your last period',
      text: hi ? `आपका पिछला पीरियड ${longDay(last, lang)} को शुरू हुआ।` : `Your last period started on ${longDay(last, lang)}.`,
    },
    { label: hi ? 'आपके साइकल की लंबाई' : 'Your cycle length', text: lengthText },
  ];

  let sum: string | undefined;
  const notes: string[] = [];
  if (b.overdue === 'soon') {
    steps.push({
      label: hi ? 'तो' : 'So',
      text: hi
        ? `यह साइकल पहले ही आपके आम ${days(len, lang)} से लंबा हो चुका है, इसलिए हम इसे अगले कुछ दिनों में मान रहे हैं — कोई पक्की तारीख़ नहीं।`
        : `This cycle is already longer than your usual ${days(len, lang)}, so we expect it within the next few days rather than on a fixed date.`,
    });
  } else {
    sum = `${dayMonth(last, lang)} + ${days(len, lang)} = ${dayMonth(next, lang)}`;
    steps.push({
      label: hi ? 'तो' : 'So',
      text: hi ? `${sum}, यानी ${longDay(next, lang)}।` : `${sum}, which is ${longDay(next, lang)}.`,
    });
  }

  if (b.overdue === 'late') {
    const late = Math.max(1, daysBetweenKeys(next, today));
    notes.push(
      hi
        ? `आपका पीरियड आपके आम समय से ${days(late, lang)} देर से है। तनाव, बीमारी, सफ़र या परीक्षा से पीरियड देर से आ सकता है। अगर प्रेग्नेंसी की कोई भी संभावना है तो टेस्ट कर लें; लगातार 3 पीरियड न आएँ तो डॉक्टर से मिलें।`
        : `Your period is ${days(late, lang)} later than usual. Stress, illness, travel or exams can delay it. If there is any chance of pregnancy, take a test; if you miss 3 periods in a row, see a doctor.`
    );
  }
  if (p.approximateDates) {
    notes.push(
      hi
        ? 'आपकी कुछ तारीख़ें अंदाज़े से हैं, इसलिए हमने संभावित दिनों की रेंज बढ़ा दी है।'
        : 'Some of your dates are approximate, so we widened the likely range.'
    );
  }
  notes.push(
    hi
      ? 'हर बार पीरियड शुरू होने के दिन उसे लॉग करें — अनुमान और सटीक होता जाएगा।'
      : 'Log the day each period starts and the guess gets sharper.'
  );

  // ── How sure ──
  const from = dayMonth(addDaysToKey(next, -spread), lang);
  const to = dayMonth(addDaysToKey(next, spread), lang);
  const sure =
    p.regularityStatus === 'regular'
      ? hi
        ? `आपके साइकल नियमित हैं, इसलिए यह अच्छा अनुमान है — ${from} से ${to} के बीच।`
        : `Your cycles are steady, so this is a good guess — most likely between ${from} and ${to}.`
      : p.regularityStatus === 'moderate_variance'
      ? hi
        ? `आपके साइकल थोड़े बदलते रहते हैं, इसलिए यह ${from} से ${to} के बीच कभी भी आ सकता है।`
        : `Your cycles vary a little, so it could come any day from ${from} to ${to}.`
      : hi
      ? `आपके साइकल काफ़ी बदलते हैं, इसलिए इसे मोटा अनुमान ही मानें — ${from} से ${to} के बीच या उससे भी अलग।`
      : `Your cycles vary a lot, so treat this as a rough guess — around ${from} to ${to}, maybe outside it.`;

  const headline = hi
    ? b.overdue === 'soon'
      ? 'हमें अगला पीरियड अगले कुछ दिनों में आने की उम्मीद है'
      : `हमें अगला पीरियड ${longDay(next, lang)} को आने की उम्मीद है`
    : b.overdue === 'soon'
    ? 'We expect your next period within the next few days'
    : `We expect your next period on ${longDay(next, lang)}`;

  const short = hi
    ? `क्योंकि आपका पिछला पीरियड ${dayMonth(last, lang)} को शुरू हुआ और आपका साइकल लगभग ${days(len, lang)} का है।`
    : `Because your last period began on ${dayMonth(last, lang)} and your cycle is about ${days(len, lang)} long.`;

  return {
    headline,
    short,
    steps,
    sum,
    sure,
    ovulation: hi
      ? `ओव्यूलेशन आम तौर पर अगले पीरियड से लगभग 14 दिन पहले होता है। ${days(len, lang)} के साइकल में यह दिन ${b.ovulationDay} है — लगभग ${dayMonth(ovKey, lang)}।`
      : `Ovulation usually happens about 14 days before the next period. In a ${len}-day cycle that is day ${b.ovulationDay} — around ${dayMonth(ovKey, lang)}.`,
    fertile: hi
      ? `शुक्राणु शरीर में कई दिन तक ज़िंदा रह सकते हैं और अंडा लगभग एक दिन, इसलिए ओव्यूलेशन से 5 दिन पहले से उसके अगले दिन तक प्रेग्नेंसी की संभावना सबसे ज़्यादा है: ${dayMonth(fertileFrom, lang)} – ${dayMonth(fertileTo, lang)}।`
      : `Sperm can live for several days and an egg for about a day, so pregnancy is most likely from 5 days before ovulation to the day after: ${dayMonth(fertileFrom, lang)} – ${dayMonth(fertileTo, lang)}.`,
    pms: hi
      ? `PMS के दिन ओव्यूलेशन के बाद से पीरियड तक होते हैं, जब हार्मोन बढ़ते और फिर गिरते हैं: ${dayMonth(pmsFrom, lang)} – ${dayMonth(pmsTo, lang)}।`
      : `PMS days fall between ovulation and your period, when hormones rise and then drop: ${dayMonth(pmsFrom, lang)} – ${dayMonth(pmsTo, lang)}.`,
    notes,
  };
}
