export interface AssessmentOption {
  id: string;
  label: string;
  description?: string;
  tag?: string;
  points?: {
    strainSensitivity?: number; // 1 (low) to 5 (high)
    pcosRisk?: number;
    pmddRisk?: number;
    cortisolSensitivity?: number;
    recoveryNeed?: number;
  };
}

export interface AssessmentQuestion {
  id: string;
  number: number;
  chapter: string;
  chapterNumber: number;
  title: string;
  subtitle: string;
  options: AssessmentOption[];
}

export const ASSESSMENT_CHAPTERS = [
  { id: 'cycle', number: 1, title: 'Your periods' },
  { id: 'movement', number: 2, title: 'Energy & exercise' },
  { id: 'sleep', number: 3, title: 'Sleep' },
  { id: 'mind', number: 4, title: 'Mood & calm' },
  { id: 'lifestyle', number: 5, title: 'Food & goals' },
];

export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  // ─── CHAPTER 1: Hormonal & Menstrual Cycle Health ────────────
  {
    id: 'q1',
    number: 1,
    chapter: 'Hormonal & Cycle Health',
    chapterNumber: 1,
    title: 'How regular are your periods?',
    subtitle: 'Count from the first day of one period to the first day of the next.',
    options: [
      { id: 'q1_opt1', label: 'About every 26–30 days', description: 'Regular — you can usually guess when it will come' },
      { id: 'q1_opt2', label: 'Sooner than every 24 days', description: 'Periods come close together' },
      { id: 'q1_opt3', label: 'Every 35 days or more', description: 'Long gaps between periods', points: { pcosRisk: 3 } },
      { id: 'q1_opt4', label: 'Irregular — hard to predict', description: 'Changes by more than a week from month to month', points: { pcosRisk: 4 } },
      { id: 'q1_opt5', label: 'No period for 3 months or more', description: 'Worth checking with a doctor', points: { pcosRisk: 5 } },
    ],
  },
  {
    id: 'q2',
    number: 2,
    chapter: 'Hormonal & Cycle Health',
    chapterNumber: 1,
    title: 'How heavy is your flow, and how bad are the cramps?',
    subtitle: 'So Unnmegh knows when you need rest, iron and water.',
    options: [
      { id: 'q2_opt1', label: 'Light flow, little or no pain', description: 'A liner or thin pad is enough' },
      { id: 'q2_opt2', label: 'Medium flow, mild cramps', description: 'You change a normal pad every 4–6 hours' },
      { id: 'q2_opt3', label: 'Heavy flow with clots, moderate cramps', description: 'A pad is full in 2–3 hours; lower back or tummy aches', points: { recoveryNeed: 3, strainSensitivity: 2 } },
      { id: 'q2_opt4', label: 'Very heavy, severe pain', description: 'A pad is full every hour, or pain keeps you in bed', points: { recoveryNeed: 4, strainSensitivity: 4 } },
    ],
  },

  // ─── CHAPTER 2: Physical Strain & Movement ───────────────────
  {
    id: 'q3',
    number: 3,
    chapter: 'Strain & Movement',
    chapterNumber: 2,
    title: 'How is your energy through the month?',
    subtitle: 'So workouts match how much energy you have.',
    options: [
      { id: 'q3_opt1', label: 'Good energy all month', description: 'You feel fine from morning to night' },
      { id: 'q3_opt2', label: 'Good mornings, a little tired after lunch', description: 'A normal afternoon dip' },
      { id: 'q3_opt3', label: 'Up and down with my cycle', description: 'Full of energy after my period, very tired before it', points: { strainSensitivity: 2, pmddRisk: 2 } },
      { id: 'q3_opt4', label: 'Tired most of the time', description: 'You wake up tired even after sleeping', points: { cortisolSensitivity: 4, recoveryNeed: 3 } },
    ],
  },
  {
    id: 'q4',
    number: 4,
    chapter: 'Strain & Movement',
    chapterNumber: 2,
    title: 'What kind of exercise do you like?',
    subtitle: 'So suggested workouts suit you.',
    options: [
      { id: 'q4_opt1', label: 'Weights and strength', description: 'Dumbbells, gym machines, bodyweight exercises' },
      { id: 'q4_opt2', label: 'Pilates, dance or easy cardio', description: 'Gentle on the knees, good for the core' },
      { id: 'q4_opt3', label: 'Yoga, stretching and walks', description: 'Calm, gentle movement', points: { recoveryNeed: 2 } },
      { id: 'q4_opt4', label: 'I am just starting out', description: 'Short, easy routines to build up slowly', points: { strainSensitivity: 3, recoveryNeed: 3 } },
    ],
  },

  // ─── CHAPTER 3: Sleep & Recovery ─────────────────────────────
  {
    id: 'q5',
    number: 5,
    chapter: 'Sleep & Recovery',
    chapterNumber: 3,
    title: 'How do you usually sleep?',
    subtitle: 'Sleep affects your mood, energy and periods.',
    options: [
      { id: 'q5_opt1', label: '7½–9 hours, deep sleep', description: 'You wake up fresh' },
      { id: 'q5_opt2', label: 'About 6½–7 hours, sometimes wake up', description: 'A little tired in the day' },
      { id: 'q5_opt3', label: 'Poor sleep in the week before my period', description: 'Restless, hot at night, or waking a lot', points: { pmddRisk: 2, cortisolSensitivity: 2 } },
      { id: 'q5_opt4', label: 'Less than 5½ hours, often broken', description: 'You rarely feel rested', points: { cortisolSensitivity: 4, recoveryNeed: 4 } },
    ],
  },
  {
    id: 'q6',
    number: 6,
    chapter: 'Sleep & Recovery',
    chapterNumber: 3,
    title: 'How do you feel when you wake up?',
    subtitle: 'Mornings say a lot about stress and sleep.',
    options: [
      { id: 'q6_opt1', label: 'Calm and awake', description: 'Ready to start the day' },
      { id: 'q6_opt2', label: 'Slow and sleepy for a while', description: 'It takes 30–60 minutes to feel awake' },
      { id: 'q6_opt3', label: 'Anxious, heart racing', description: 'Worried thoughts as soon as you wake', points: { cortisolSensitivity: 4, strainSensitivity: 2 } },
      { id: 'q6_opt4', label: 'I wake at 2–4 AM and can’t sleep again', description: 'Often worse before a period', points: { cortisolSensitivity: 3, pmddRisk: 2 } },
    ],
  },

  // ─── CHAPTER 4: Mental & Somatic Support ─────────────────────
  {
    id: 'q7',
    number: 7,
    chapter: 'Mental & Somatic Support',
    chapterNumber: 4,
    title: 'How do you feel in the week before your period?',
    subtitle: 'PMS (and its stronger form, PMDD) shows up 7–10 days before a period.',
    options: [
      { id: 'q7_opt1', label: 'About the same as usual', description: 'Little or no change in mood' },
      { id: 'q7_opt2', label: 'A little bloated or sore', description: 'Mood mostly fine' },
      { id: 'q7_opt3', label: 'Moody, irritable and tired', description: 'Less patience and motivation', points: { pmddRisk: 2 } },
      { id: 'q7_opt4', label: 'Very low, angry or anxious', description: 'It gets in the way of daily life (this can be PMDD)', points: { pmddRisk: 5, cortisolSensitivity: 2, strainSensitivity: 3 } },
    ],
  },
  {
    id: 'q8',
    number: 8,
    chapter: 'Mental & Somatic Support',
    chapterNumber: 4,
    title: 'What helps you calm down?',
    subtitle: 'So Unnmegh suggests the right videos and calming tools.',
    options: [
      { id: 'q8_opt1', label: 'Gentle body exercises', description: 'Humming, neck release and slow movements, with videos' },
      { id: 'q8_opt2', label: 'Stretches for cramps', description: 'Gentle yoga for tummy and back pain' },
      { id: 'q8_opt3', label: 'Tapping and grounding', description: 'For moments of panic or a sudden low mood' },
      { id: 'q8_opt4', label: 'Breathing and changing worried thoughts', description: 'Slow breathing and kinder ways to think' },
    ],
  },

  // ─── CHAPTER 5: Metabolism & Health Goals ─────────────────────
  {
    id: 'q9',
    number: 9,
    chapter: 'Metabolism & Health Goals',
    chapterNumber: 5,
    title: 'How do you feel between meals?',
    subtitle: 'This says something about blood sugar and PCOS.',
    options: [
      { id: 'q9_opt1', label: 'Fine — I can wait for meals easily', description: 'Steady energy' },
      { id: 'q9_opt2', label: 'I crave sweets in the afternoon', description: 'More before my period — that is common' },
      { id: 'q9_opt3', label: 'Shaky or very tired when hungry', description: 'Or I have PCOS signs', points: { pcosRisk: 4 } },
      { id: 'q9_opt4', label: 'I often skip meals when stressed', description: 'Eating at odd times', points: { cortisolSensitivity: 3 } },
    ],
  },
  {
    id: 'q10',
    number: 10,
    chapter: 'Metabolism & Health Goals',
    chapterNumber: 5,
    title: 'What do you want help with most?',
    subtitle: 'Unnmegh will focus on this first.',
    options: [
      { id: 'q10_opt1', label: 'Irregular periods or PCOS', description: 'Track my cycle and manage PCOS signs', points: { pcosRisk: 3 } },
      { id: 'q10_opt2', label: 'Mood swings and anxiety before periods', description: 'Calming tools, videos and support', points: { pmddRisk: 3 } },
      { id: 'q10_opt3', label: 'Bad cramps or heavy flow', description: 'Pain relief, rest and when to see a doctor', points: { strainSensitivity: 3, recoveryNeed: 3 } },
      { id: 'q10_opt4', label: 'More energy and fitness', description: 'Workouts that fit each week of my cycle' },
    ],
  },
];

export interface ArchetypeResult {
  id: string;
  name: string;
  tagline: string;
  description: string;
  primaryCondition: string;
  recommendedStrainSensitivity: 'gentle' | 'balanced' | 'dynamic';
  defaultTherapy: 'somatic' | 'cbt' | 'breathwork';
  cortisolOverrideDefault: boolean;
  pmddAlertDefault: boolean;
  sleepTargetHours: number;
}

export function calculateArchetype(answers: Record<string, string>): ArchetypeResult {
  let pcosScore = 0;
  let pmddScore = 0;
  let cortisolScore = 0;
  let strainScore = 0;

  // Tally scores from selected options
  ASSESSMENT_QUESTIONS.forEach((q) => {
    const selectedOptionId = answers[q.id];
    if (selectedOptionId) {
      const option = q.options.find((o) => o.id === selectedOptionId);
      if (option?.points) {
        if (option.points.pcosRisk) pcosScore += option.points.pcosRisk;
        if (option.points.pmddRisk) pmddScore += option.points.pmddRisk;
        if (option.points.cortisolSensitivity) cortisolScore += option.points.cortisolSensitivity;
        if (option.points.strainSensitivity) strainScore += option.points.strainSensitivity;
      }
    }
  });

  // Check specific selections
  const primaryGoal = answers['q10'];
  const cycleLength = answers['q1'];
  const pmsSeverity = answers['q7'];

  // Determine Archetype based on predominant clinical profile
  if (
    pcosScore >= 4 ||
    primaryGoal === 'q10_opt1' ||
    cycleLength === 'q1_opt3' ||
    cycleLength === 'q1_opt4' ||
    cycleLength === 'q1_opt5'
  ) {
    return {
      id: 'pcos_strain_adaptive',
      name: 'Cycle Balance',
      tagline: 'Steady energy and a more regular rhythm',
      description: 'Your answers point to irregular or long cycles. Unnmegh favours steady meals, regular movement and gentle strength work, and keeps an eye on your cycle length.',
      primaryCondition: 'Irregular cycles',
      recommendedStrainSensitivity: 'gentle',
      defaultTherapy: 'somatic',
      cortisolOverrideDefault: true,
      pmddAlertDefault: true,
      sleepTargetHours: 8.5,
    };
  }

  if (pmddScore >= 4 || primaryGoal === 'q10_opt2' || pmsSeverity === 'q7_opt4') {
    return {
      id: 'pmdd_luteal_shield',
      name: 'Pre-period Care',
      tagline: 'Extra support before your period',
      description: 'Your mood and energy dip before your period. Unnmegh plans lighter days and more calming suggestions in that week.',
      primaryCondition: 'Pre-period mood',
      recommendedStrainSensitivity: 'gentle',
      defaultTherapy: 'somatic',
      cortisolOverrideDefault: true,
      pmddAlertDefault: true,
      sleepTargetHours: 8.5,
    };
  }

  if (cortisolScore >= 4 || strainScore >= 4 || primaryGoal === 'q10_opt3') {
    return {
      id: 'high_cortisol_restorative',
      name: 'Rest & Recover',
      tagline: 'A calmer body and better sleep',
      description: 'Your answers show tiredness, pain or poor sleep. Unnmegh puts rest, sleep and calming first.',
      primaryCondition: 'Stress & recovery',
      recommendedStrainSensitivity: 'gentle',
      defaultTherapy: 'somatic',
      cortisolOverrideDefault: true,
      pmddAlertDefault: false,
      sleepTargetHours: 8.5,
    };
  }

  // Default balanced / athletic archetype
  return {
    id: 'empowered_cycle_optimizer',
    name: 'Cycle in Sync',
    tagline: 'Energy that follows your cycle',
    description: 'You have a steady base. Unnmegh suggests harder workouts after your period and gentler days before it.',
    primaryCondition: 'General wellbeing',
    recommendedStrainSensitivity: 'dynamic',
    defaultTherapy: 'somatic',
    cortisolOverrideDefault: true,
    pmddAlertDefault: false,
    sleepTargetHours: 8.0,
  };
}
