// ============================================================
// Unnmegh: Bio-Adaptive Health & Mental Therapy — Type System
// ============================================================

// ─── Biometric Data ─────────────────────────────────────────

export interface HRVData {
  current: number;          // milliseconds
  baseline: number;         // personal baseline ms
  status: 'below' | 'at' | 'above';
  label: string;            // e.g. "32 ms (Below Baseline)"
  delta: number;            // % deviation from baseline
}

export interface SleepData {
  hoursSlept: number;
  minutesSlept: number;
  deficit: boolean;
  severity: 'mild' | 'moderate' | 'severe';
  label: string;            // e.g. "6h 30m (1h short)" or "Not logged"
  quality: number;          // 0-100
  logged: boolean;          // false until the user logs last night's sleep
}

export interface SleepLog {
  date: string;             // local "YYYY-MM-DD" of the morning after
  hours: number;
}

export interface CortisolData {
  level: 'low' | 'normal' | 'elevated' | 'high';
  value: number;            // µg/dL
  isOverride: boolean;      // triggers workout override
  timestamp: string;
}

/**
 * Daily body snapshot. Everything here is DERIVED from what the user logs
 * (pain, flow, mood, energy, sleep, assessment). Unnmegh has no wearable or
 * lab connection, so `hrv` and `cortisol` are internal model estimates and
 * must never be shown as measurements.
 */
export interface BiometricSnapshot {
  hrv: HRVData;
  sleep: SleepData;
  cortisol: CortisolData;
  strainScore: number;      // 0-100 daily strain
  strainLevel: 'low' | 'moderate' | 'high' | 'severe';
  recoveryScore: number;    // 0-100 readiness, the inverse view of strain
}

// ─── Cycle Tracking ─────────────────────────────────────────

export type CyclePhase =
  | 'menstrual'
  | 'follicular'
  | 'ovulatory'
  | 'luteal'
  | 'irregular'
  | 'anovulatory';

export interface CycleData {
  currentDay: number;       // e.g. Day 45
  expectedLength: number;   // normal ~28 days
  phase: CyclePhase;
  isIrregular: boolean;
  lastPeriodDate: string;   // ISO date
  label: string;            // "Day 45 (Irregular Phase)"
  progesteroneStatus: 'rising' | 'peak' | 'dropping' | 'low';
  conditions: string[];     // user-chosen focus areas, never auto-diagnosed
  hasCycleData?: boolean;   // false until the user has saved period dates
}

export interface PastCycleRecord {
  id: string;
  cycleNumber: number;      // 1 = most recent, 2 = previous, etc.
  startDate: string;        // ISO date string e.g. '2026-09-02'
  endDate?: string;         // ISO date string e.g. '2026-09-07'
  daysAgo: number;          // relative days ago
  lengthDays: number;       // e.g. 28 days
  periodDurationDays: number;// e.g. 5 days
  /** "I don't remember exactly": the start is a guess (around early/mid/late in a month). */
  approximate?: boolean;
}

export interface PrecautionMeasure {
  id: string;
  category: 'cramp_prep' | 'pmdd_shield' | 'fatigue_warning' | 'iron_nutrition' | 'workout_pacing';
  title: string;
  advice: string;
  phaseTarget: string;
  urgency: 'low' | 'moderate' | 'high';
  daysUntilActive: number;
}

export interface CyclePhaseBreakdown {
  phase: CyclePhase;
  phaseName: string;
  phaseDescription: string;
  hormoneOverview: string;
  daysRemainingInPhase: number;
}

export interface UserFriendlyInsight {
  id: string;
  category: 'hormone' | 'nutrition' | 'movement' | 'recovery';
  headline: string;
  explanation: string;
  actionTip: string;
  icon: string;
}

export interface HealthScores {
  hormonalHarmony: number;      // 0-100
  autonomicRecovery: number;    // 0-100
  cycleStability: number;       // 0-100
}

export interface CyclePrediction {
  nextPeriodDate: string;
  daysUntilNextPeriod: number;
  ovulationWindow: string;
  lutealPhaseWindow: string;
  predictedCycleLength: number;
  regularityStatus: 'regular' | 'moderate_variance' | 'irregular_pcos';
  confidencePercentage: number;
  precautionMeasures: PrecautionMeasure[];
  cycleVarianceDays?: number;
  /** Some saved period dates are approximate, so the prediction is less certain. */
  approximateDates?: boolean;
  fertileWindow?: string;
  ovulationDate?: string;
  cyclePhaseBreakdown?: CyclePhaseBreakdown;
  userFriendlyInsights?: UserFriendlyInsight[];
  healthScores?: HealthScores;
  /** What the prediction was worked out from — shown as “why this date?”. */
  basis?: PredictionBasis;
}

/** The numbers behind a prediction, so Unnmegh can explain every date. */
export interface PredictionBasis {
  /** Date key (YYYY-MM-DD) of the first day of her last period. */
  lastPeriodStart: string;
  /** Cycle lengths used, most recent first. */
  lengths: number[];
  /** Recent-weighted average of those lengths, before any answer from her check-up. */
  weightedLength: number;
  /** The cycle length used for the prediction. */
  lengthUsed: number;
  /** Her check-up answer about how often periods come, when it changed the length. */
  answer?: 'short' | 'long' | 'irregular' | 'absent';
  /** Give-or-take in days. */
  spreadDays: number;
  /** Day of the cycle we expect ovulation on. */
  ovulationDay: number;
  /** The period is later than the usual length: 'late' (regular) or 'soon' (irregular, shown as due within days). */
  overdue?: 'late' | 'soon';
  /** No saved dates: the numbers are defaults. */
  defaults?: boolean;
}

// ─── Mood & Symptom Logging ─────────────────────────────────

export type MoodLevel = 1 | 2 | 3 | 4 | 5;
export type PainLevel = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
export type FlowIntensity = 'none' | 'spotting' | 'light' | 'moderate' | 'heavy' | 'severe';

/** Tummy symptoms that often come with periods and are rarely tracked. */
export type DigestiveSymptom = 'bloating' | 'constipation' | 'loose_motions' | 'nausea';

export interface SymptomLog {
  id: string;
  date: string;
  mood?: MoodLevel;
  energy?: string;
  pain?: PainLevel;
  flow?: FlowIntensity;
  voiceJournal?: boolean;
  notes?: string;
  timestamp: string;
  tags?: string[];
  painLocation?: string[];
  reliefMethods?: string[];
  flowColor?: string;
  productsUsed?: Record<string, number>;
  transcript?: string;
  audioDuration?: string;
  /** Voice journal: file name of the recording in the app's journal folder (stays on this phone). */
  audioFile?: string;
  /** Voice journal: how the text was made. */
  transcriptSource?: 'speech' | 'typed';
  /** Tummy symptoms logged that day. */
  digestive?: DigestiveSymptom[];
  /** Saved from the 10-second daily check-in (one per day, updated in place). */
  checkIn?: boolean;
}

// ─── Adaptive Movement / Workout ─────────────────────────────

export interface AdaptiveWorkout {
  id: string;
  title: string;
  duration: string;          // "20 min"
  intensity: 'restorative' | 'gentle' | 'moderate' | 'vigorous';
  type: string;              // e.g. "Pelvic Floor Flow"
  description: string;
  overriddenFrom?: string;   // what was originally scheduled
  reason?: string;           // biological reasoning
  tags: string[];
  libraryWorkoutId?: string; // session the in-app player runs
}

export interface WorkoutHistory {
  date: string;
  original: string;          // original planned workout
  adapted: string;           // what it was changed to
  reason: string;            // why it was changed
  strainAtTime: number;
}

// ─── Mental Therapy & Somatic Videos ─────────────────────────

export interface YouTubeVideoSession {
  id: string;
  title: string;
  channel: string;
  youtubeUrl: string;
  youtubeId: string;
  duration: string;
  description: string;
  category: 'vagus' | 'pelvic' | 'pmdd' | 'stress';
  tag: string;
  targetFocus: string;
}

export interface TherapySession {
  id: string;
  type: 'somatic' | 'cbt' | 'breathwork' | 'grounding';
  title: string;
  description: string;
  durationSeconds: number;
  isPlaying: boolean;
  progress: number;          // 0-1
  youtubeUrl?: string;
  youtubeId?: string;
}

export interface CBTPrompt {
  id: string;
  trigger: string;           // what symptom triggered this
  prompt: string;            // the reframing question
  placeholder: string;       // input hint
  userResponse?: string;
}

// ─── YourGoGirl counsellor (used by src/lib/yourGoGirlEngine.ts) ───

export type CounsellorMode =
  | 'empathetic_counsellor'
  | 'focus_motivation'
  | 'cycle_disturbances'
  | 'somatic_cbt';

export type CounsellorTopic =
  | 'general'
  | 'focus'
  | 'motivation'
  | 'disturbances'
  | 'menstruation'
  | 'emotional'
  | 'body'
  | 'safety';

/** A tappable action under a YourGoGirl reply (call a helpline, open a screen). */
export interface YourGoGirlAction {
  label: string;
  kind: 'call' | 'route' | 'url' | 'share';
  value: string;              // phone number, app route, web link, or text to share
}

/** Language YourGoGirl answers in. */
export type ChatLanguage = 'en' | 'hinglish' | 'hi';

export interface YourGoGirlMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
  /** ISO time the message was written (older messages only have `timestamp`). */
  createdAt?: string;
  /** Language of a bot reply. */
  lang?: ChatLanguage;
  /**
   * What each follow-up chip asks, in the wording YourGoGirl matches best
   * (the chips themselves are shown in `followUpSuggestions`, in her language).
   */
  followUpQueries?: string[];
  category?: CounsellorTopic;
  mode?: CounsellorMode;
  /** Which answer in the built-in knowledge base produced this reply. */
  intentId?: string;
  /** Red-flag reply: shown with an urgent banner. */
  urgent?: boolean;
  biologicalWhy?: string;
  gentleActionSteps?: string[];
  /** When this needs a doctor rather than self-care. */
  whenToSeeDoctor?: string;
  affirmation?: string;
  followUpSuggestions?: string[];
  actions?: YourGoGirlAction[];
  /** Her 👍 / 👎 on this answer (also sent anonymously to find gaps). */
  feedback?: 'up' | 'down';
  feedbackReason?: string;
}

// ─── Details for Sync, referral and care contacts ───────────

/** Answers to the quick yes/no safety check (question id → yes). */
export type HealthCheckAnswers = Record<string, boolean>;

export type ReferralLevel = 'urgent' | 'soon' | 'routine' | 'none';

export interface ReferralReason {
  id: string;
  title: string;
  detail: string;
  level: Exclude<ReferralLevel, 'none'>;
  specialist: 'gynaecologist' | 'counsellor' | 'doctor';
}

export interface ReferralResult {
  /** True when at least one answer means she should see a gynaecologist/doctor. */
  referable: boolean;
  level: ReferralLevel;
  reasons: ReferralReason[];
  counsellorSuggested: boolean;
  counsellorReasons: ReferralReason[];
  /** She said she has had thoughts of harming herself: show crisis lines first. */
  crisis: boolean;
  /** Take a pregnancy test before anything else. */
  pregnancyTestFirst: boolean;
  watchFor: string[];
}

export interface CareContact {
  id: string;
  name: string;
  role: 'gynaecologist' | 'counsellor' | 'other';
  phone: string;
  note?: string;
}

// ─── Clinical Report ─────────────────────────────────────────

export interface DailyDataPoint {
  day: number;               // 1-90 (90 = today)
  dateKey: string;           // local "YYYY-MM-DD"
  painSeverity: number | null; // highest pain logged that day, null = not logged
  cycleDay: number | null;   // null = before the first saved period
  isMenstrual: boolean;
  isAnovulatory: boolean;    // inside a cycle longer than 35 days
}

export interface ClinicalAnomaly {
  id: string;
  type: 'anovulatory_gap' | 'pain_cluster' | 'hrv_drop' | 'sleep_deficit' | 'flow_heavy' | 'mood_pattern' | 'digestive';
  severity: 'moderate' | 'severe' | 'critical';
  title: string;
  description: string;
  icon: string;
}

export interface ClinicalReport {
  trendData: DailyDataPoint[];
  anomalies: ClinicalAnomaly[];
  generatedAt?: string;
  isGenerating: boolean;
}

export interface FineTuningSettings {
  archetypeId: string;
  archetypeName: string;
  archetypeTagline: string;
  archetypeDescription: string;
  strainSensitivity: 'gentle' | 'balanced' | 'dynamic';
  preferredTherapy: 'somatic' | 'cbt' | 'breathwork';
  autoCortisolOverride: boolean;
  pmddEarlyShield: boolean;
  dailySleepTargetHours: number;
  primaryCondition: string;
}

// ─── App State ───────────────────────────────────────────────

export interface AppState {
  // User & Auth
  userName: string;
  userEmail?: string;
  userPhoto?: string;
  /** One of Unnmegh's illustrated girls as her profile picture (used when there is no photo). */
  /** An illustrated girl, or a drawn one: "drawn:<tone>:<hair>" (see src/lib/avatarDraw.ts). */
  userAvatar?: 'journal' | 'tea' | 'phone' | 'stretch' | 'meditate' | 'study' | 'shield' | `drawn:${string}` | null;
  isAuthenticated: boolean;
  isOfflineAccount: boolean;   // true when signed in on this device only
  /** "Try without an account": everything stays on this phone until she creates one. */
  isGuest: boolean;
  focusAreas: string[];        // chosen after she has seen the app (Home card or Profile)
  /** Home's "what should Unnmegh help with?" card is hidden until this date (YYYY-MM-DD). */
  focusPromptSnoozedUntil: string;
  /** Setup steps she skipped for now ("questions", "period", …); sensible defaults are used. */
  skippedSyncSteps: string[];
  /** Home's "Personalise Unnmegh" card is hidden until this date (YYYY-MM-DD). */
  personalisePromptSnoozedUntil: string;
  /**
   * Backup bookkeeping: entries she deleted on this phone that the server may
   * still have (log ids, period start dates, care-contact ids). Cleared once
   * the server has deleted them too.
   */
  deletedLogIds: string[];
  deletedCycleStarts: string[];
  deletedContactIds: string[];

  // Assessment & Fine-Tuning
  isAssessmentCompleted: boolean;
  assessmentAnswers: Record<string, string>;
  fineTuningSettings: FineTuningSettings;

  // Details for Sync (first-run setup) and doctor referral
  healthCheck: HealthCheckAnswers;
  healthCheckCompleted: boolean;
  /** ISO time the whole "Details for Sync" setup was finished; empty until then. */
  syncCompletedAt: string;
  careContacts: CareContact[];

  // Biometrics
  biometrics: BiometricSnapshot;

  // Cycle & Prediction
  cycle: CycleData;
  rememberedCyclesCount: number;
  pastCycles: PastCycleRecord[];
  cyclePrediction: CyclePrediction;

  // Symptom & sleep logs
  symptomLogs: SymptomLog[];
  sleepLogs: SleepLog[];
  patternFlags: string[];      // non-diagnostic patterns from the user's logs

  // Move / Adaptive workouts
  todayWorkout: AdaptiveWorkout;
  workoutHistory: WorkoutHistory[];
  showBiologicalReasoning: boolean;

  // Mind / Therapy
  activeTherapy: TherapySession;
  cbtPrompt: CBTPrompt;
  sosActive: boolean;

  // YourGoGirl AI Counsellor
  yourGoGirlMessages: YourGoGirlMessage[];
  yourGoGirlMode: CounsellorMode;

  // Clinical report
  clinicalReport: ClinicalReport;

  // Actions
  login: (email?: string, name?: string, options?: { offline?: boolean }) => void;
  signup: (name: string, email: string, focusAreas?: string[], options?: { offline?: boolean }) => void;
  /** Starts Unnmegh on this phone with no account. */
  startGuest: () => void;
  /** Turns the guest session into an account, keeping everything she logged. */
  upgradeGuest: (name: string, email: string, options?: { offline?: boolean }) => void;
  setFocusAreas: (areas: string[]) => void;
  snoozeFocusPrompt: (days: number) => void;
  /** Skips one setup step for now. */
  skipSyncStep: (step: string) => void;
  /** Skips the rest of setup: sensible defaults, full Home, personalise later. */
  skipSetup: () => void;
  snoozePersonalise: (days: number) => void;
  logSleep: (hours: number) => void;
  logout: () => Promise<void> | void;
  updateUserPhoto: (uri: string) => void;
  /** Choose an illustrated avatar (clears the photo), or null for her initial. */
  setUserAvatar: (avatar: AppState['userAvatar']) => void;
  clearUserPhoto: () => void;
  completeAssessment: (answers: Record<string, string>) => void;
  savePastCycles: (count: number, cycles: PastCycleRecord[]) => void;
  updateFineTuningSettings: (settings: Partial<FineTuningSettings>) => void;
  toggleAudioPlayback: () => void;
  updateAudioProgress: (progress: number) => void;
  submitCBTResponse: (response: string) => void;
  triggerSOS: () => void;
  dismissSOS: () => void;
  toggleBiologicalReasoning: () => void;
  generateClinicalPDF: () => Promise<void> | void;
  logSymptom: (log: Partial<SymptomLog>) => void;
  /** Saves today's 10-second check-in (updates today's check-in if there is one). */
  saveCheckIn: (fields: Partial<SymptomLog>, sleepHours?: number) => void;
  deleteSymptomLog: (id: string) => void;
  setStrainScore: (score: number) => void;
  fineTuneAllAnalytics: () => void;
  addYourGoGirlMessage: (msg: YourGoGirlMessage) => void;
  setYourGoGirlMode: (mode: CounsellorMode) => void;
  clearYourGoGirlChat: () => void;
  deleteYourGoGirlMessage: (id: string) => void;
  rateYourGoGirlMessage: (id: string, rating: 'up' | 'down', reason?: string) => void;
  saveHealthCheck: (answers: HealthCheckAnswers) => void;
  markSyncComplete: () => void;
  addCareContact: (contact: Omit<CareContact, 'id'>) => void;
  removeCareContact: (id: string) => void;
  /** Backup calls this once the server no longer has these deleted entries. */
  forgetDeletions: (done: { logs?: string[]; cycles?: string[]; contacts?: string[] }) => void;
}
