import type { CyclePhase } from '@/types';

/**
 * Indian food for every part of the cycle — everyday, affordable home food
 * (dal, ragi, jaggery, greens), vegetarian first, with egg/fish/meat as an
 * "if you eat it" option.
 *
 * Sources (checked 30 Nov 2026):
 *  - ICMR-NIN, Anaemia booklet: green leafy vegetables, bajra, ragi, chana dal,
 *    peas and rajma are iron-rich; vitamin C helps the body absorb plant iron.
 *  - ICMR-NIN Dietary Guidelines for Indians (2024): keep tea/coffee at least
 *    1 hour away from meals — their tannins block iron.
 *  - ICMR-NIN Indian Food Composition Tables 2017: ragi has the most calcium of
 *    any cereal (about 344–364 mg per 100 g).
 */

export interface StarFood {
  id: string;
  name: string;
  /** Hindi / regional names she may know it by. */
  aka: string;
  /** What it gives the body, in plain words. */
  gives: string;
  /** Easy ways to eat it at home. */
  ideas: string;
  /** An honest catch, if there is one. */
  note?: string;
}

export const STAR_FOODS: StarFood[] = [
  {
    id: 'dal',
    name: 'Dal, rajma & chana',
    aka: 'Masoor, moong, chana dal, kala chana, rajma, lobia',
    gives: 'Plant iron and protein — they help replace iron lost in your period and keep you full.',
    ideas: 'A bowl of dal with lunch and dinner · rajma or chole with rice · sprouts chaat · besan chilla.',
    note: 'Squeeze lemon on top: vitamin C helps your body take in the iron.',
  },
  {
    id: 'ragi',
    name: 'Ragi',
    aka: 'Nachni, finger millet, mandua',
    gives: 'The most calcium of any grain, plus iron and fibre — good for bones, cramps and steady energy.',
    ideas: 'Ragi roti or dosa · ragi porridge (ambli/kanji) · ragi laddoo with til and gur · ragi mudde with sambar.',
  },
  {
    id: 'jaggery',
    name: 'Jaggery',
    aka: 'Gur, vellam, bella',
    gives: 'A little iron and a comforting sweet taste — a better choice than white sugar for that craving.',
    ideas: 'A small piece after lunch · til-gur chikki · gur in ragi laddoo.',
    note: 'It is still sugar. A small piece is enough — it cannot fix anaemia on its own.',
  },
  {
    id: 'greens',
    name: 'Green leafy vegetables',
    aka: 'Palak, methi, bathua, sarson, chaulai (amaranth), drumstick/moringa leaves',
    gives: 'Iron, folate, calcium and fibre — help with tiredness and constipation around your period.',
    ideas: 'Palak dal · methi thepla or paratha · sarson saag · moringa leaves in sambar · chaulai sabzi.',
    note: 'Wash leaves well, and eat them with a vitamin C food like lemon, tomato or amla.',
  },
  {
    id: 'til',
    name: 'Til & seeds',
    aka: 'Sesame (til), flax (alsi), pumpkin seeds',
    gives: 'Iron, calcium and healthy fats — a handful helps with cramps and cravings.',
    ideas: 'Til chutney · til-gur laddoo · a spoon of roasted seeds on poha or curd.',
  },
  {
    id: 'curd',
    name: 'Curd & buttermilk',
    aka: 'Dahi, chaas, mattha',
    gives: 'Calcium and good bacteria — gentle on the stomach on bloated or loose-motion days.',
    ideas: 'Curd with lunch · jeera chaas · raita with cucumber or boondi.',
  },
  {
    id: 'amla',
    name: 'Amla, lemon & guava',
    aka: 'Amla, nimbu, amrood, oranges',
    gives: 'Vitamin C — it helps your body absorb the iron from dal, greens and ragi.',
    ideas: 'Lemon on dal and sabzi · amla murabba or chutney · a guava or orange as a snack.',
  },
  {
    id: 'eggs',
    name: 'Eggs, fish & meat (if you eat them)',
    aka: 'Anda, machhli, chicken, mutton, liver',
    gives: 'Iron your body absorbs most easily, plus protein and vitamin B12.',
    ideas: 'An egg bhurji or boiled egg · fish curry · chicken with roti and salad.',
  },
];

/** Small habits that matter as much as the food. */
export const FOOD_HABITS: { title: string; text: string }[] = [
  { title: 'Lemon with your dal', text: 'Vitamin C (lemon, amla, tomato, guava) helps your body take in iron from plant foods.' },
  { title: 'Chai one hour away from meals', text: 'Tea and coffee block iron. Have them at least an hour before or after you eat.' },
  { title: 'Cook in an iron kadhai', text: 'Cooking sabzi or dal in an iron kadhai adds a little extra iron to your food.' },
  { title: 'Drink enough water', text: 'Water, nimbu pani or coconut water help with bloating, headaches and constipation.' },
  { title: 'Eat on time', text: 'Skipping meals can make cramps, mood swings and tiredness worse. Small, regular meals help.' },
];

export interface PhasePlate {
  phase: CyclePhase;
  title: string;
  why: string;
  foods: string[];
  /** One easy plate for the day. */
  plate: string;
  easeOff?: string;
}

/** What to put on your plate in each part of the cycle. */
export const PHASE_PLATES: PhasePlate[] = [
  {
    phase: 'menstrual',
    title: 'Period days',
    why: 'You lose iron with your period, and warm, simple food is easier on cramps.',
    foods: ['Dal or rajma with lemon', 'Palak, methi or bathua', 'Ragi porridge or roti', 'A small piece of gur after a meal', 'Warm ajwain or ginger water'],
    plate: 'Ragi roti + palak dal with a squeeze of lemon + curd',
    easeOff: 'Go easy on chai with meals, very salty snacks and fried food — they can add to bloating and tiredness.',
  },
  {
    phase: 'follicular',
    title: 'After your period',
    why: 'Energy rises. Protein and iron help your body rebuild after the period.',
    foods: ['Sprouts or chana chaat', 'Eggs or paneer', 'Moong dal chilla', 'Fruits like guava and oranges', 'Whole grains — bajra, jowar, ragi'],
    plate: 'Moong dal chilla with mint chutney + a guava',
  },
  {
    phase: 'ovulatory',
    title: 'Around ovulation',
    why: 'Often your most active days. Fibre and water keep energy steady.',
    foods: ['Salads with cucumber and tomato', 'Curd or chaas', 'Seasonal fruit', 'Dal and brown or hand-pounded rice', 'Til or flax seeds'],
    plate: 'Vegetable pulao + raita + kachumber salad',
  },
  {
    phase: 'luteal',
    title: 'Before your period (PMS days)',
    why: 'Cravings, bloating and mood swings are common now. Calcium and steady meals can ease PMS.',
    foods: ['Ragi laddoo or ragi dosa', 'Roasted chana, peanuts or makhana', 'Banana', 'Curd', 'Til-gur chikki (a small piece)'],
    plate: 'Ragi dosa + sambar + a small til-gur chikki',
    easeOff: 'Cut down on salt, packaged chips and fizzy drinks — they make bloating worse.',
  },
  {
    phase: 'irregular',
    title: 'Every day',
    why: 'When cycles are irregular, steady blood sugar and enough iron help most.',
    foods: ['Dal at two meals', 'Greens every day', 'Ragi, bajra or jowar roti', 'Curd or paneer', 'Nuts and seeds instead of sweets'],
    plate: 'Bajra roti + methi sabzi + dal + curd',
    easeOff: 'Keep maida, sweets and sugary drinks for sometimes.',
  },
];

export function plateForPhase(phase: CyclePhase | undefined): PhasePlate {
  const p = phase === 'anovulatory' ? 'irregular' : phase;
  return PHASE_PLATES.find((x) => x.phase === p) ?? PHASE_PLATES[PHASE_PLATES.length - 1];
}

export const FOOD_NOTE =
  'Food helps, but it can’t fix everything. If you feel very tired, dizzy or breathless, or your periods are heavy, ask for a haemoglobin (Hb) test — iron tablets may be needed.';

export const FOOD_SOURCES = [
  { name: 'ICMR-NIN — Anaemia', url: 'https://www.nin.res.in/ebooks/Anaemia1.pdf' },
  { name: 'ICMR-NIN — Dietary Guidelines for Indians 2024', url: 'https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI24thJune2024fin.pdf' },
];
