/**
 * Unnmegh — In-App User Feedback Form (Google Apps Script builder)
 *
 * HOW TO USE
 * 1. Go to https://script.google.com and click "New project".
 * 2. Delete the sample code, paste this whole file, and click Save.
 * 3. Select "createUnnmeghFeedbackForm" from the function dropdown and click Run.
 * 4. Approve the permissions Google asks for (creates a Form and a Sheet in your Drive).
 * 5. Open "Execution log" to copy:
 *    - Published form link (share this or put it in Unnmegh → Settings)
 *    - Edit link (to tweak questions later)
 *    - Google Sheet link (where responses are stored automatically)
 *
 * DESIGN CHOICES
 * - Anonymous by default: email collection is off; contact field at the end is optional.
 * - Matches Unnmegh's privacy promise: no ads, no forced identity, quick 2-minute form.
 * - Covers every major Unnmegh feature, platform (Android APK / mobile web / desktop web),
 *   Hindi vs English, offline saving, cloud backup, bugs, and feature requests.
 * - Branching sends users who report a bug to a short bug-details section, then straight to final thoughts.
 */

function createUnnmeghFeedbackForm() {
  var form = FormApp.create('Unnmegh — Share Your Feedback');
  form.setDescription(
    'Thank you for using Unnmegh! 💗\n\n' +
    'This quick feedback form takes about 2 minutes and helps us fix bugs and make Unnmegh better for you.\n\n' +
    '🔒 Anonymous by default — email collection is turned off.\n' +
    '⏱️ Mostly quick taps; skip any optional question you prefer not to answer.\n' +
    '⚠️ Please do not enter sensitive personal medical records here.'
  );
  form.setCollectEmail(false);
  form.setAllowResponseEdits(false);
  form.setProgressBar(true);
  form.setShowLinkToRespondAgain(true);
  form.setConfirmationMessage(
    'Thank you for sharing your feedback! 💗 Every response helps us improve Unnmegh.'
  );

  // ─── Section 1: Overall experience ──────────────────────────
  form.addScaleItem()
    .setTitle('Overall, how would you rate Unnmegh?')
    .setBounds(1, 5)
    .setLabels('Needs a lot of work', 'Love it')
    .setRequired(true);

  form.addScaleItem()
    .setTitle('How likely are you to recommend Unnmegh to a friend?')
    .setBounds(0, 10)
    .setLabels('Not likely', 'Definitely would')
    .setRequired(false);

  form.addMultipleChoiceItem()
    .setTitle('Where do you mainly use Unnmegh?')
    .setChoiceValues([
      'Android app (APK)',
      'Mobile website (phone browser)',
      'Desktop / laptop website',
      'Both app and website'
    ])
    .showOtherOption(true)
    .setRequired(true);

  form.addMultipleChoiceItem()
    .setTitle('Which language do you use in Unnmegh?')
    .setChoiceValues([
      'English',
      'हिन्दी (Hindi)',
      'Both English and Hindi'
    ])
    .showOtherOption(true)
    .setRequired(false);

  form.addMultipleChoiceItem()
    .setTitle('How long have you been using Unnmegh?')
    .setChoiceValues([
      'Just started today',
      'A few days',
      '1–4 weeks',
      'More than a month'
    ])
    .setRequired(false);

  // ─── Section 2: Features & usefulness ───────────────────────
  form.addPageBreakItem()
    .setTitle('Features & Experience')
    .setHelpText('Tell us which parts of Unnmegh work well for you.');

  form.addCheckboxItem()
    .setTitle('Which features have you used? (pick all that apply)')
    .setChoiceValues([
      'Period tracking & "why this date" predictions',
      '10-second daily check-in (mood, pain, flow)',
      'YourGoGirl chat',
      'Pad Care timer & pad guide',
      'Fitness & Weight',
      'Study Focus & Exam planner',
      'Mind Games, Breathing & SOS',
      'PCOS Care',
      'Confidence Booster',
      'Indian food guide',
      'Myths & facts',
      'Affordable care (Jan Aushadhi / clinics)',
      'Doctor report (PDF)',
      'Offline mode & saved offline view',
      'Account login & online backup',
      'App lock (PIN / biometric)'
    ])
    .showOtherOption(true);

  form.addGridItem()
    .setTitle('How satisfied are you with these areas?')
    .setRows([
      'Ease of use & navigation',
      'Speed & smoothness (no blank screens / lag)',
      'Design, colours & readability',
      'Period prediction accuracy',
      'Privacy & offline control',
      'Hindi translation quality',
      'Login & online backup experience'
    ])
    .setColumns(['Poor', 'Okay', 'Good', 'Great', "Didn't use"]);

  form.addMultipleChoiceItem()
    .setTitle('What do you like MOST about Unnmegh?')
    .setChoiceValues([
      'Privacy-first / works offline without an account',
      'Period & cycle predictions with explanations',
      'YourGoGirl guidance in simple words',
      'Clean, calm design',
      'Indian context (food, myths, Jan Aushadhi, Hindi)',
      'Study, fitness & mind tools in one place',
      'Doctor-ready PDF report',
      'No ads or tracking'
    ])
    .showOtherOption(true);

  // ─── Section 3: Feedback type / bug gate ────────────────────
  form.addPageBreakItem()
    .setTitle('Anything not working?')
    .setHelpText('Help us catch bugs or rough edges.');

  var issueGate = form.addMultipleChoiceItem()
    .setTitle('Did you run into any bug, blank screen, or problem?')
    .setRequired(true);

  // ─── Section 4: Bug details (branch) ────────────────────────
  var pBug = form.addPageBreakItem()
    .setTitle('Tell us about the problem')
    .setHelpText('Even a one-line description helps us reproduce and fix it fast.');

  form.addCheckboxItem()
    .setTitle('What kind of problem happened? (pick all that apply)')
    .setChoiceValues([
      'Blank or slow-loading page',
      'App crashed or froze',
      'Login / sign-up / email confirmation issue',
      'Online backup or sync issue',
      'APK download or install issue',
      'Offline mode / saved data issue',
      'Notification or reminder issue',
      'Text cut off, wrong translation, or layout glitch',
      'Prediction or chart looked wrong'
    ])
    .showOtherOption(true);

  form.addParagraphTextItem()
    .setTitle('Which screen were you on and what happened?')
    .setHelpText('Example: "On mobile Chrome, tapped Pad Care from Home and saw a blank screen."')
    .setRequired(false);

  form.addTextItem()
    .setTitle('Device, browser, or Android version (optional)')
    .setHelpText('Example: "Redmi Note 12, Chrome" or "Android 14, APK"')
    .setRequired(false);

  form.addMultipleChoiceItem()
    .setTitle('How often does this happen?')
    .setChoiceValues([
      'Just once',
      'Sometimes',
      'Every time I try it'
    ])
    .setRequired(false);

  // ─── Section 5: Ideas & final words ─────────────────────────
  var pFinal = form.addPageBreakItem()
    .setTitle('Ideas & Final Thoughts')
    .setHelpText('Almost done — thank you!');

  form.addCheckboxItem()
    .setTitle('What should we improve or add next? (pick up to 3)')
    .setChoiceValues([
      'Better / smarter period predictions',
      'More accurate Hindi or regional languages',
      'Faster loading & smoother navigation',
      'Better offline & backup reliability',
      'More fitness workouts or yoga plans',
      'More PCOS / symptom insights',
      'Better doctor report formatting',
      'More calming sounds / games',
      'iOS app support'
    ])
    .showOtherOption(true);

  form.addParagraphTextItem()
    .setTitle('Any feature request, suggestion, or message for our team?')
    .setHelpText('Optional — please avoid sharing private medical details.')
    .setRequired(false);

  form.addTextItem()
    .setTitle('Email if you want us to follow up on a bug (optional)')
    .setHelpText('Leave blank to stay 100% anonymous.')
    .setRequired(false);

  // ─── Branching (set after all sections exist) ───────────────
  issueGate.setChoices([
    issueGate.createChoice('Yes, I hit a bug or issue', pBug),
    issueGate.createChoice('No, everything worked smoothly', pFinal)
  ]);

  // ─── Link responses to a new Google Sheet ───────────────────
  var sheet = SpreadsheetApp.create('Unnmegh User Feedback Responses');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());

  Logger.log('✅ Unnmegh feedback form created!');
  Logger.log('Share / put in app: ' + form.getPublishedUrl());
  Logger.log('Edit form:          ' + form.getEditUrl());
  Logger.log('Responses sheet:    ' + sheet.getUrl());
}
