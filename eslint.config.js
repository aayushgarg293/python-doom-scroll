// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  { ignores: ['dist/*', 'android/*', 'ios/*', '.expo/*', 'coverage/*'] },
  {
    files: ['**/__tests__/**/*.{js,ts,tsx}'],
    languageOptions: {
      globals: { describe: 'readonly', it: 'readonly', test: 'readonly', expect: 'readonly', beforeEach: 'readonly', jest: 'readonly' },
    },
  },
  { rules: { 'react-hooks/exhaustive-deps': 'error', 'no-console': ['warn', { allow: ['warn', 'error'] }] } },
  {
    // Node scripts run outside the app and report to the terminal.
    files: ['scripts/**/*.js'],
    languageOptions: { globals: { __dirname: 'readonly', require: 'readonly', process: 'readonly' } },
    rules: { 'no-console': 'off' },
  },
]);
