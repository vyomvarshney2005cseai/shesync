// Expo's defaults, plus one change: our own files under src/ (outside src/i18n/)
// go through src/i18n/jsx-runtime.ts so text can appear in Hindi (Settings → Language).
// node_modules stays on the default React JSX runtime so Metro never tries to resolve
// the app's `@/i18n/jsx-runtime` alias inside third-party packages (or create a
// circular import with react-native).
const path = require('node:path');

const srcPrefix = path.join(__dirname, 'src') + path.sep;
const i18nPrefix = path.join(__dirname, 'src', 'i18n') + path.sep;
const isAppSource = (file) => !!file && file.startsWith(srcPrefix) && !file.startsWith(i18nPrefix);

module.exports = function (api) {
  api.cache(true);
  return {
    overrides: [
      {
        test: isAppSource,
        presets: [['babel-preset-expo', { jsxImportSource: '@/i18n' }]],
      },
      {
        test: (file) => !isAppSource(file),
        presets: ['babel-preset-expo'],
      },
    ],
  };
};
