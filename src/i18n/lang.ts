/** The app's display language. English is the source; Hindi comes from src/i18n/hi.ts. */
export type AppLanguage = 'en' | 'hi';

let current: AppLanguage = 'en';

/** Set by the root layout from the saved setting, before anything renders. */
export function setRuntimeLanguage(lang: AppLanguage) {
  current = lang;
}

export function getRuntimeLanguage(): AppLanguage {
  return current;
}
