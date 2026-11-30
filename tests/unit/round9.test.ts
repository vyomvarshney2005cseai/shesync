// Round 9: harder mind games, PCOS check-in results, pain and ratings in
// words, pad shopping links, more YourGoGirl questions, verified videos,
// notifications and the English / हिन्दी switch.
import assert from 'node:assert/strict';
import {
  SUDOKU_SPECS,
  countSudokuSolutions,
  createMemoryDeck,
  createSlidePuzzle,
  createSudoku,
  isSlideSolved,
  isSudokuSolved,
  makeMathsQuestion,
  sudokuConflicts,
} from '@/lib/games';
import { pcosLevel, pcosResult, pcosScore } from '@/lib/pcosResult';
import { PAIN_WORDS, painIndex, painLabel } from '@/lib/painWords';
import { PACKET_CHECKS, PAD_GUIDE_NOTE, PAD_HOURS, PAD_HOURS_BADGE, PAD_SHOPS, RECOMMENDED_PADS } from '@/constants/padGuide';
import { HAIR_STYLES, SKIN_TONES, drawnId, parseDrawn } from '@/lib/avatarDraw';
import { QUICK_PROMPT_TOPICS, QUICK_TOPIC_GROUPS, matchIntent } from '@/lib/yourGoGirlEngine';
import { QUICK_GROUP_LABELS, QUICK_TOPIC_LABELS } from '@/lib/yourGoGirlLang';
import { HINGLISH_QUESTIONS } from '@/lib/yourGoGirlHinglish';
import { HINDI_QUESTIONS } from '@/lib/yourGoGirlHindi';
import { FITNESS_SEARCHES, FITNESS_VIDEOS, MIND_SEARCHES, MIND_VIDEOS, STUDY_VIDEOS } from '@/constants/wellnessVideos';
import { SOMATIC_YOUTUBE_VIDEOS } from '@/constants/somaticVideos';
import { WHATS_NEW, buildNotifications, unreadCount, type NotificationInput } from '@/lib/notifications';
import { setRuntimeLanguage } from '@/i18n/lang';
import { tr, translateProps } from '@/i18n/translate';
import { HI } from '@/i18n/hi';
import { useSettingsStore } from '@/store/useSettingsStore';
import { BRAND_ICON_NAMES } from '@/components/icons/brandIconData';

(globalThis as { __DEV__?: boolean }).__DEV__ = false;

const tests: [string, () => void | Promise<void>][] = [];
const test = (name: string, f: () => void | Promise<void>) => tests.push([name, f]);

/** Small seeded random numbers, so every run is the same. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

// ── Mind games ──
test('sudoku: the 9×9 expert puzzle has exactly one solution and few clues', () => {
  for (const seed of [1, 2, 3]) {
    const spec = SUDOKU_SPECS.expert;
    const { puzzle, solution } = createSudoku(spec, rng(seed));
    assert.equal(puzzle.length, 81);
    assert.ok(isSudokuSolved(solution, spec), 'solution is valid');
    assert.equal(sudokuConflicts(puzzle, spec).size, 0, 'no clashes in the clues');
    puzzle.forEach((v, i) => v && assert.equal(v, solution[i]));
    const givens = puzzle.filter(Boolean).length;
    assert.ok(givens >= spec.minGivens && givens <= 40, `givens ${givens}`);
    assert.equal(countSudokuSolutions([...puzzle], spec), 1);
  }
  // The harder 6×6 shows fewer numbers than before (12+, not 14+).
  const six = createSudoku(SUDOKU_SPECS.hard, rng(9));
  assert.equal(countSudokuSolutions([...six.puzzle], SUDOKU_SPECS.hard), 1);
  assert.ok(six.puzzle.filter(Boolean).length <= 16);
});

test('maths: expert questions are harder and the answer is always an option', () => {
  const r = rng(4);
  const kinds = new Set<string>();
  for (let i = 0; i < 300; i++) {
    const q = makeMathsQuestion(4, r);
    assert.equal(q.options.length, 4, q.text);
    assert.equal(new Set(q.options).size, 4, q.text);
    assert.ok(q.options.includes(q.answer), q.text);
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0, q.text);
    // Close distractors: every option within 11 of the answer.
    for (const o of q.options) assert.ok(Math.abs(o - q.answer) <= 11, `${q.text}: ${o} vs ${q.answer}`);
    if (q.text.includes('%')) kinds.add('percent');
    if (q.text.includes('²')) kinds.add('square');
    if (/×.*\+.*×/.test(q.text)) kinds.add('two-step');
  }
  assert.deepEqual([...kinds].sort(), ['percent', 'square', 'two-step']);
  // Squares and percentages are worked out right.
  for (let i = 0; i < 200; i++) {
    const q = makeMathsQuestion(4, r);
    const sq = q.text.match(/^(\d+)²$/);
    if (sq) assert.equal(q.answer, Number(sq[1]) ** 2);
    const pc = q.text.match(/^(\d+)% of (\d+)$/);
    if (pc) assert.equal(q.answer, (Number(pc[1]) * Number(pc[2])) / 100);
  }
});

test('memory: 12 look-alike pairs on expert, every symbol exactly twice', () => {
  const deck = createMemoryDeck(12, rng(5), true);
  assert.equal(deck.length, 24);
  const counts = new Map<string, number>();
  deck.forEach((c) => counts.set(c.symbol, (counts.get(c.symbol) ?? 0) + 1));
  assert.equal(counts.size, 12);
  counts.forEach((n) => assert.equal(n, 2));
  assert.equal(createMemoryDeck(10, rng(6)).length, 20);
});

test('slide: the 5×5 expert board is mixed and has 24 tiles plus the gap', () => {
  const tiles = createSlidePuzzle(5, 300, rng(7));
  assert.equal(tiles.length, 25);
  assert.equal(new Set(tiles).size, 25);
  assert.ok(!isSlideSolved(tiles));
});

// ── PCOS check-in result ──
const NONE = { bodyHair: 0, acne: 0, hairThinning: 0, darkPatches: 0 } as const;
test('pcos: the result grows with the signs and compares with last time', () => {
  assert.equal(pcosLevel(NONE), 'none');
  assert.equal(pcosLevel({ ...NONE, acne: 1 }), 'mild');
  assert.equal(pcosLevel({ ...NONE, acne: 2, hairThinning: 2 }), 'moderate');
  assert.equal(pcosLevel({ ...NONE, bodyHair: 3 }), 'moderate');
  assert.equal(pcosLevel({ ...NONE, bodyHair: 3, acne: 3 }), 'strong');
  assert.equal(pcosScore({ bodyHair: 3, acne: 2, hairThinning: 1, darkPatches: 1 }), 7);

  const ctx = { irregular: false, diagnosed: 'unknown' as const };
  const first = pcosResult({ ...NONE, acne: 1 }, undefined, ctx);
  assert.equal(first.trend, 'first');
  assert.equal(first.doctor, 'none');
  assert.equal(first.signs.length, 1);
  assert.equal(first.signs[0].word, 'Mild');

  const better = pcosResult({ ...NONE, acne: 1 }, { ...NONE, acne: 3, bodyHair: 1 }, ctx);
  assert.equal(better.trend, 'better');
  assert.equal(better.signs[0].change, 'better');

  const worse = pcosResult({ ...NONE, bodyHair: 2, darkPatches: 2 }, { ...NONE, bodyHair: 1 }, ctx);
  assert.equal(worse.trend, 'worse');
  assert.equal(worse.signs.find((s) => s.id === 'darkPatches')!.change, 'new');
  assert.notEqual(worse.doctor, 'none');
});

test('pcos: irregular periods plus signs → see a gynaecologist soon; waist note from 80 cm', () => {
  const r = pcosResult({ ...NONE, acne: 1, waistCm: 84 }, undefined, { irregular: true, diagnosed: 'unknown', weekMinutes: 40 });
  assert.equal(r.doctor, 'soon');
  assert.ok(r.notes.some((n) => /80 cm/.test(n)));
  assert.ok(r.notes.some((n) => /40 of 150 minutes/.test(n)));
  const diagnosed = pcosResult({ ...NONE, bodyHair: 3, acne: 3 }, undefined, { irregular: true, diagnosed: 'yes' });
  assert.equal(diagnosed.doctor, 'routine');
  assert.equal(pcosResult(NONE, undefined, { irregular: false, diagnosed: 'unknown' }).notes.length, 0);
});

// ── Words, not numbers ──
test('pain: five words, and old 0–10 entries map to the right word', () => {
  assert.deepEqual(PAIN_WORDS.map((w) => w.label), ['None', 'Mild', 'Moderate', 'Severe', 'Very severe']);
  const expected = ['None', 'Mild', 'Mild', 'Mild', 'Moderate', 'Moderate', 'Moderate', 'Severe', 'Severe', 'Very severe', 'Very severe'];
  for (let v = 0; v <= 10; v++) assert.equal(painLabel(v), expected[v], `pain ${v}`);
  for (const w of PAIN_WORDS) assert.equal(PAIN_WORDS[painIndex(w.value)!].id, w.id);
  assert.equal(painIndex(null), null);
});

// ── Pad Care shopping ──
test('pad guide: 4–6 hours, recommended cotton/organic pads (Pee Safe, Nua) and 10 packet checks', () => {
  assert.equal(PAD_HOURS.ideal, '4–6 hours');
  assert.ok(PAD_HOURS.points.some((p) => /4–6 hours/.test(p)));
  assert.ok(PAD_HOURS.points.some((p) => /8 hours/.test(p)));
  const ids = RECOMMENDED_PADS.map((p) => p.id);
  for (const id of ['peesafe', 'plush', 'flawsome', 'nua']) assert.ok(ids.includes(id), id);
  for (const p of RECOMMENDED_PADS) {
    assert.ok(p.points.length >= 3 && p.goodFor && p.query, p.id);
    assert.match(`${p.name} ${p.kind} ${p.points.join(' ')}`, /cotton/i, `${p.id} is a cotton pad`);
    if (p.site) assert.match(p.site.url, /^https:\/\//);
    for (const shop of PAD_SHOPS) {
      const url = new URL(shop.url(p.query));
      assert.equal(url.protocol, 'https:');
      assert.ok(decodeURIComponent(url.search.replace(/\+/g, ' ')).includes(p.query), `${shop.id} ${p.id}`);
    }
  }
  assert.equal(PAD_SHOPS.find((x) => x.id === 'amazon')!.url('nua cotton sanitary pads'), 'https://www.amazon.in/s?k=nua+cotton+sanitary+pads&ref=nb_sb_noss');
  assert.match(PAD_HOURS_BADGE, /4–6 hours/);
  assert.equal(PACKET_CHECKS.length, 10);
  for (const t of ['ISI', 'made of', 'Fragrance-free', 'expiry', 'Sealed']) assert.ok(PACKET_CHECKS.some((c) => c.title.includes(t)), t);
  assert.match(PAD_GUIDE_NOTE, /not paid ads/);
  assert.match(PAD_GUIDE_NOTE, /4–6 hours/);
});

test('avatars: 8 skin tones × 8 looks, ids round-trip', () => {
  assert.equal(SKIN_TONES.length, 8);
  assert.ok(HAIR_STYLES.length >= 8);
  assert.ok(HAIR_STYLES.some((h) => h.id === 'hijab') && HAIR_STYLES.some((h) => h.id === 'curly'));
  for (const t of SKIN_TONES) for (const h of HAIR_STYLES) {
    const p = parseDrawn(drawnId(t.id, h.id))!;
    assert.equal(p.tone.id, t.id);
    assert.equal(p.hair.id, h.id);
  }
  assert.equal(parseDrawn('journal'), null);
  assert.equal(parseDrawn('drawn:t9:long'), null);
});

// ── YourGoGirl: more questions ──
test('yourgogirl: 40+ quick questions, each routed to its own answer, in 3 languages', () => {
  assert.ok(QUICK_PROMPT_TOPICS.length >= 40, `${QUICK_PROMPT_TOPICS.length}`);
  assert.equal(new Set(QUICK_PROMPT_TOPICS.map((t) => t.id)).size, QUICK_PROMPT_TOPICS.length);
  for (const t of QUICK_PROMPT_TOPICS) {
    assert.ok(QUICK_TOPIC_LABELS[t.id]?.hinglish && QUICK_TOPIC_LABELS[t.id]?.hi, `labels for ${t.id}`);
    assert.ok(HINGLISH_QUESTIONS[t.prompt], `Hinglish question for ${t.id}`);
    assert.ok(HINDI_QUESTIONS[t.prompt], `Hindi question for ${t.id}`);
    if (t.group) {
      const m = matchIntent(t.prompt);
      assert.equal(m.intent?.id, t.id, `"${t.prompt}" → ${m.intent?.id}`);
    }
  }
  for (const g of QUICK_TOPIC_GROUPS) assert.ok(QUICK_GROUP_LABELS[g].hi.length > 0);
  for (const g of ['periods', 'body', 'mind'] as const) assert.ok(QUICK_PROMPT_TOPICS.filter((t) => t.group === g).length >= 6, g);
});

// ── Videos ──
test('videos: more of them, valid YouTube ids, no duplicates, no mislabelled ones', () => {
  const ID = /^[\w-]{11}$/;
  for (const list of [FITNESS_VIDEOS, MIND_VIDEOS, STUDY_VIDEOS]) {
    assert.equal(new Set(list.map((v) => v.youtubeId)).size, list.length);
    for (const v of list) {
      assert.match(v.youtubeId, ID, v.title);
      assert.ok(v.title && v.channel && v.why, v.youtubeId);
      assert.notEqual(v.channel, 'YouTube', `${v.title} needs its real channel`);
    }
  }
  assert.ok(FITNESS_VIDEOS.length >= 15, `${FITNESS_VIDEOS.length} fitness`);
  assert.ok(MIND_VIDEOS.length >= 12, `${MIND_VIDEOS.length} mind`);
  // IDs found to be wrong or removed when checked against YouTube.
  const all = [...FITNESS_VIDEOS, ...MIND_VIDEOS, ...STUDY_VIDEOS, ...SOMATIC_YOUTUBE_VIDEOS].map((v) => v.youtubeId);
  for (const bad of ['FXPGuNU-BYA', 'iL7vgJTaBpU', 'mQ6c6T58-vI', 'wILdKJ44kZY']) assert.ok(!all.includes(bad), bad);
  for (const v of SOMATIC_YOUTUBE_VIDEOS) assert.equal(v.youtubeUrl, `https://www.youtube.com/watch?v=${v.youtubeId}`);
  for (const s of [...FITNESS_SEARCHES, ...MIND_SEARCHES]) assert.ok(s.label && s.query);
  assert.ok(FITNESS_SEARCHES.some((s) => /[ऀ-ॿ]/.test(s.query)), 'a Hindi search');
});

// ── Notifications ──
const base: NotificationInput = {
  today: '2026-11-30',
  now: Date.UTC(2026, 10, 30, 6),
  hasCycleData: true,
  daysUntilNextPeriod: 3,
  checkedInToday: false,
  healthCheckDone: true,
  isGuest: false,
  setupDone: 6,
  setupTotal: 6,
};
test('notifications: today, coming up and what is new, with stable ids', () => {
  const items = buildNotifications(base);
  assert.ok(items.some((n) => n.id === 'checkin-2026-11-30' && n.kind === 'today'));
  assert.ok(items.some((n) => n.title === 'Period in about 3 days'));
  assert.equal(items.filter((n) => n.kind === 'new').length, WHATS_NEW.length);
  const late = buildNotifications({ ...base, daysUntilNextPeriod: -2, checkedInToday: true });
  assert.ok(late.some((n) => n.title === 'Your period is 2 days late'));
  assert.ok(!late.some((n) => n.id.startsWith('checkin-')));
  const fresh = buildNotifications({ ...base, hasCycleData: false, isGuest: true, setupDone: 2 });
  assert.ok(fresh.some((n) => n.id === 'add-period'));
  assert.ok(fresh.some((n) => n.id === 'guest-backup'));
  assert.ok(fresh.some((n) => n.id === 'setup-2'));
  assert.equal(unreadCount(items, items.map((n) => n.id)), 0);
  assert.equal(unreadCount(items, []), items.length);
  for (const n of [...items, ...late, ...fresh]) if (n.action) assert.match(n.action.href, /^\//);
});

// ── Language ──
test('language: English is untouched, Hindi comes from the dictionary and patterns', () => {
  setRuntimeLanguage('en');
  assert.equal(tr('Home'), 'Home');
  assert.equal(translateProps({ children: 'Home' })?.children, 'Home');
  setRuntimeLanguage('hi');
  try {
    assert.equal(tr('Home'), HI.Home);
    assert.equal(tr('  Home '), ` ${HI.Home} `.replace(/^ /, '  '));
    assert.equal(tr('Day 5'), 'दिन 5');
    assert.equal(tr('Your period is 2 days late'), 'आपका पीरियड 2 दिन देर से है');
    assert.equal(tr('Search Tampons on Zepto').startsWith('Zepto पर'), true);
    // Names, numbers and her own words stay as they are.
    for (const keep of ['Priya', '42', 'my own note about today']) assert.equal(tr(keep), keep);
    const p = translateProps({ children: ['Home', 3], accessibilityLabel: 'Home', testID: 'Home' })!;
    assert.deepEqual(p.children, [HI.Home, 3]);
    assert.equal(p.accessibilityLabel, HI.Home);
    assert.equal(p.testID, 'Home', 'ids are never translated');
    // The dictionary is real Hindi, never English or empty.
    const entries = Object.entries(HI);
    assert.ok(entries.length >= 1500, `${entries.length} Hindi strings`);
    for (const [en, hi] of entries) {
      assert.ok(hi.trim().length > 0, en);
      assert.ok(/[ऀ-ॿ]/.test(hi) || /^[\d\s·•%:/+-]*[A-Za-z][\w\s&.'’-]*$/.test(hi), `${en} → ${hi}`);
    }
    // Language names are never translated, so anyone can find theirs.
    assert.equal(HI.English, undefined);
  } finally {
    setRuntimeLanguage('en');
  }
});

test('language: choosing Hindi also switches YourGoGirl and voice journal', () => {
  const s = useSettingsStore.getState();
  s.setAppLanguage('hi');
  let now = useSettingsStore.getState();
  assert.equal(now.appLanguage, 'hi');
  assert.equal(now.chatLanguage, 'hi');
  assert.equal(now.journalLang, 'hi-IN');
  s.setAppLanguage('en');
  now = useSettingsStore.getState();
  assert.equal(now.appLanguage, 'en');
  assert.equal(now.chatLanguage, 'auto');
  assert.ok(BRAND_ICON_NAMES.includes('language'));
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
  console.log(`${passed}/${tests.length} round-9 tests passed`);
  if (passed !== tests.length) process.exit(1);
})();
