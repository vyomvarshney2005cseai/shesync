// Round 10: gentle myth-busting, Indian food advice, an explanation for every
// prediction, and Jan Aushadhi / affordable clinic finder.
import assert from 'node:assert/strict';
import { CUSTOM_NOTE, MYTH_PROMISE, MYTH_TOPICS, PERIOD_MYTHS, mythsByTopic } from '@/constants/periodMyths';
import { FOOD_HABITS, PHASE_PLATES, STAR_FOODS, plateForPhase } from '@/constants/indianFood';
import { FINDERS, FREE_SERVICES, JAN_AUSHADHI, cleanPin, mapsUrl } from '@/constants/affordableCare';
import { calculateCyclePredictionAndPrecautions } from '@/constants/cyclePrediction';
import { dayMonth, explainPrediction, longDay, predictedStartKey } from '@/lib/predictionWhy';
import { addDaysToKey, todayKey } from '@/lib/dates';
import { buildYourGoGirlReply } from '@/lib/yourGoGirlEngine';
import { WHATS_NEW } from '@/lib/notifications';
import { BRAND_ICON_NAMES } from '@/components/icons/brandIconData';
import { setRuntimeLanguage } from '@/i18n/lang';
import { tr } from '@/i18n/translate';
import type { PastCycleRecord } from '@/types';

const tests: [string, () => void | Promise<void>][] = [];
const test = (name: string, f: () => void | Promise<void>) => tests.push([name, f]);

/** Saved periods: the latest started `startedDaysAgo` days ago, with the given lengths (most recent first). */
function cycles(startedDaysAgo: number, lengths: number[], approximate = false): PastCycleRecord[] {
  let start = addDaysToKey(todayKey(), -startedDaysAgo);
  return lengths.map((len, i) => {
    const c = { id: `c${i}`, cycleNumber: i + 1, daysAgo: 0, lengthDays: len, periodDurationDays: 5, startDate: start, approximate: approximate && i === 0 } as PastCycleRecord;
    start = addDaysToKey(start, -(lengths[i + 1] ?? len));
    return c;
  });
}

test('myths: every belief has a topic, customs say it is her choice, and nothing mocks', () => {
  assert.ok(PERIOD_MYTHS.length >= 26);
  for (const m of PERIOD_MYTHS) {
    assert.ok(['customs', 'food', 'body', 'health'].includes(m.topic), m.id);
    if (m.custom) assert.equal(m.topic, 'customs', `${m.id} is a custom`);
    assert.doesNotMatch(`${m.fact} ${m.why} ${m.origin ?? ''}`, /\b(silly|stupid|nonsense|foolish|superstitio|ridiculous|backward)/i, m.id);
  }
  for (const id of ['pickle', 'kitchen', 'temple', 'separate']) {
    const m = PERIOD_MYTHS.find((x) => x.id === id)!;
    assert.ok(m.custom && m.origin, `${id} explains where it may come from and leaves the custom to her`);
  }
  assert.match(CUSTOM_NOTE, /your choice/);
  assert.match(MYTH_PROMISE, /never laugh/);
  const counted = MYTH_TOPICS.filter((t) => t.id !== 'all').reduce((a, t) => a + mythsByTopic(t.id).length, 0);
  assert.equal(counted, PERIOD_MYTHS.length, 'every myth sits in exactly one topic');
  assert.ok(PERIOD_MYTHS.filter((m) => m.origin).length >= 20, 'most beliefs say where they may come from');
});

test('food: dal, ragi, jaggery and greens, a plate for every phase, honest notes', () => {
  const ids = STAR_FOODS.map((f) => f.id);
  for (const id of ['dal', 'ragi', 'jaggery', 'greens']) assert.ok(ids.includes(id), id);
  assert.match(STAR_FOODS.find((f) => f.id === 'jaggery')!.note!, /still sugar/, 'jaggery is not oversold');
  assert.match(STAR_FOODS.find((f) => f.id === 'ragi')!.gives, /calcium/i);
  for (const phase of ['menstrual', 'follicular', 'ovulatory', 'luteal', 'irregular'] as const) {
    const p = plateForPhase(phase);
    assert.equal(p.phase, phase);
    assert.ok(p.foods.length >= 4 && p.plate && p.why);
  }
  assert.equal(plateForPhase('anovulatory').phase, 'irregular');
  assert.equal(plateForPhase(undefined).phase, 'irregular');
  assert.match(plateForPhase('menstrual').foods.join(' '), /dal|rajma/i);
  assert.ok(FOOD_HABITS.some((h) => /hour/.test(h.text) && /tea|chai/i.test(`${h.title} ${h.text}`)), 'tea away from meals');
  assert.equal(PHASE_PLATES.length, 5);
});

test('prediction: “we expect your period on … because …” matches the date shown', () => {
  const p = calculateCyclePredictionAndPrecautions(3, cycles(10, [28, 30, 29]));
  assert.ok(p.basis, 'the engine keeps its working');
  const why = explainPrediction(p, 'en')!;
  const next = predictedStartKey(p)!;
  assert.equal(next, addDaysToKey(todayKey(), p.daysUntilNextPeriod));
  assert.match(why.headline, new RegExp(`^We expect your next period on ${longDay(next, 'en')}$`));
  assert.match(why.short, new RegExp(`^Because your last period began on ${dayMonth(p.basis!.lastPeriodStart, 'en')}`));
  assert.match(why.steps[1].text, /Your last 3 cycles were 28, 30 and 29 days long\. Recent ones count more, so we use 29 days\./);
  assert.equal(why.sum, `${dayMonth(p.basis!.lastPeriodStart, 'en')} + ${p.basis!.lengthUsed} days = ${dayMonth(next, 'en')}`);
  assert.match(why.ovulation, /about 14 days before/);
  assert.match(why.fertile, /5 days before ovulation/);
  assert.match(why.pms, /between ovulation and your period/);
  // Shown date and explained date agree.
  const shown = new Date(`${next}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  assert.equal(p.nextPeriodDate, shown);
});

test('prediction: late, irregular, approximate and check-up answers are explained', () => {
  const late = calculateCyclePredictionAndPrecautions(2, cycles(32, [28, 28]));
  assert.equal(late.basis!.overdue, 'late');
  const lw = explainPrediction(late, 'en')!;
  assert.ok(lw.notes.some((n) => /days? later than usual/.test(n) && /3 periods/.test(n)));

  const longAnswer = calculateCyclePredictionAndPrecautions(1, cycles(5, [28]), { q1: 'q1_opt3' });
  assert.equal(longAnswer.basis!.answer, 'long');
  assert.match(explainPrediction(longAnswer, 'en')!.steps[1].text, /every 35 days or more, so we use 38 days/);

  const irregular = calculateCyclePredictionAndPrecautions(-1, cycles(50, [30]));
  const iw = explainPrediction(irregular, 'en')!;
  if (irregular.basis!.overdue === 'soon') assert.match(iw.headline, /within the next few days/);
  assert.match(iw.sure, /rough guess/);

  const approx = calculateCyclePredictionAndPrecautions(1, cycles(6, [28], true));
  assert.ok(explainPrediction(approx, 'en')!.notes.some((n) => /approximate/.test(n)));

  // No saved dates → nothing is explained (and no date is invented).
  assert.equal(explainPrediction(calculateCyclePredictionAndPrecautions(1, []), 'en'), null);
});

test('prediction: Hindi explanation carries the same dates', () => {
  const p = calculateCyclePredictionAndPrecautions(2, cycles(8, [30, 28]));
  const hi = explainPrediction(p, 'hi')!;
  const next = predictedStartKey(p)!;
  assert.ok(hi.headline.includes(longDay(next, 'hi')));
  assert.match(hi.headline, /उम्मीद है/);
  assert.match(hi.short, /^क्योंकि/);
  for (const s of [hi.headline, hi.short, hi.sure, hi.ovulation, hi.fertile, hi.pms, ...hi.steps.map((x) => x.text), ...hi.notes]) {
    assert.match(s, /[ऀ-ॿ]/, s);
    assert.doesNotMatch(s, /\b(days|because|cycle)\b/i, s);
  }
});

test('chat: “when is my next period” says why', () => {
  const p = calculateCyclePredictionAndPrecautions(2, cycles(12, [28, 28]));
  const ctx = {
    userName: 'Priya', cycle: { currentDay: 13, phase: 'follicular', hasCycleData: true, isIrregular: false, label: 'Day 13', conditions: [], expectedLength: 28, lastPeriodDate: '', progesteroneStatus: 'low' },
    biometrics: {}, symptomLogs: [], fineTuningSettings: {}, mode: 'empathetic_counsellor', cyclePrediction: p,
  } as never;
  const en = JSON.stringify(buildYourGoGirlReply('when is my next period', ctx));
  assert.match(en, /Because your last period began on/);
  const hiReply = JSON.stringify(buildYourGoGirlReply('mera agla period kab aayega', { ...(ctx as object), language: 'hinglish' } as never));
  assert.match(hiReply, /Kyunki aapka last period/);
});

test('affordable care: Jan Aushadhi, ₹1 pads, map searches by PIN or near me', () => {
  assert.equal(cleanPin('201 009'), '201009');
  assert.equal(cleanPin('012345'), null);
  assert.equal(cleanPin('2010'), null);
  assert.equal(mapsUrl('Jan Aushadhi Kendra'), 'https://www.google.com/maps/search/?api=1&query=Jan%20Aushadhi%20Kendra%20near%20me');
  assert.equal(mapsUrl('Jan Aushadhi Kendra', '201009'), 'https://www.google.com/maps/search/?api=1&query=Jan%20Aushadhi%20Kendra%20near%20201009');
  assert.equal(mapsUrl('Government hospital', 'abc'), 'https://www.google.com/maps/search/?api=1&query=Government%20hospital%20near%20me');
  assert.deepEqual(FINDERS.map((f) => f.id), ['jak', 'govt', 'phc', 'gynae', 'lab']);
  assert.match(JAN_AUSHADHI.pads, /₹1 per pad/);
  assert.equal(JAN_AUSHADHI.helpline, '18001808080');
  assert.deepEqual(FREE_SERVICES.map((s) => s.id), ['esanjeevani', '104', '108']);
  for (const s of FREE_SERVICES) if (s.url) assert.match(s.url, /^https:\/\//);
});

test('wired in: What’s New, icons and Hindi for every new string', () => {
  for (const id of ['new-why-dates', 'new-food', 'new-myths', 'new-affordable']) assert.ok(WHATS_NEW.some((n) => n.id === id), id);
  for (const icon of ['food', 'myths', 'clinic']) assert.ok(BRAND_ICON_NAMES.includes(icon as never), icon);
  setRuntimeLanguage('hi');
  try {
    const strings: string[] = [];
    const add = (...s: (string | undefined)[]) => s.forEach((x) => x && strings.push(x));
    for (const m of PERIOD_MYTHS) add(m.myth, m.fact, m.why, m.origin);
    for (const f of STAR_FOODS) add(f.name, f.aka, f.gives, f.ideas, f.note);
    for (const p of PHASE_PLATES) add(p.title, p.why, p.plate, p.easeOff, ...p.foods);
    for (const h of FOOD_HABITS) add(h.title, h.text);
    for (const f of FINDERS) add(f.title, f.sub);
    for (const s of FREE_SERVICES) add(s.name, s.what, s.callLabel, s.urlLabel);
    add(JAN_AUSHADHI.what, JAN_AUSHADHI.pads, JAN_AUSHADHI.helplineLabel, ...JAN_AUSHADHI.tips, CUSTOM_NOTE, MYTH_PROMISE);
    for (const t of MYTH_TOPICS) add(t.label);
    for (const n of WHATS_NEW.slice(0, 4)) add(n.title, n.body);
    const missing = strings.filter((s) => tr(s) === s);
    assert.deepEqual(missing, [], 'all new text has Hindi');
    assert.equal(tr('All 26 beliefs'), 'सभी 26 मान्यताएँ');
    assert.equal(tr('Searching near 201009.'), '201009 के पास खोज रहे हैं।');
    assert.equal(tr('Find Jan Aushadhi Kendra near you on the map'), 'नक्शे पर अपने पास जन औषधि केंद्र खोजें');
  } finally {
    setRuntimeLanguage('en');
  }
});

(async () => {
  let passed = 0;
  for (const [name, f] of tests) {
    try {
      await f();
      passed++;
    } catch (e) {
      console.log(`FAIL ${name}\n  ${(e as Error).message}`);
    }
  }
  console.log(`${passed}/${tests.length} round-10 tests passed`);
  if (passed !== tests.length) process.exit(1);
})();
