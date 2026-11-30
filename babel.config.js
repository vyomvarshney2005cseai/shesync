// Expo's defaults, plus one change: JSX goes through src/i18n/jsx-runtime.ts
// so every text the app shows can appear in Hindi (Settings → Language).
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [['babel-preset-expo', { jsxImportSource: '@/i18n' }]],
  };
};
