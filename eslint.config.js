import js from '@eslint/js';
import globals from 'globals';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';

export default [
  {
    ignores: ['**/node_modules/**', '**/dist/**', '**/out/**', '**/release/**', '**/data/**', '**/coverage/**'],
  },
  js.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
    },
    rules: {
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_', ignoreRestSiblings: true }],
      eqeqeq: ['warn', 'always', { null: 'ignore' }],
      'prefer-const': 'warn',
      'consistent-return': 'warn',
      'prefer-template': 'warn',
      'object-shorthand': 'warn',
      'no-else-return': 'warn',
      'no-shadow': 'warn',
    },
  },
  // API, shared package, desktop main process, config files and Node tests run in Node.
  {
    files: ['apps/api/**/*.js', 'apps/desktop/**/*.{js,cjs}', 'packages/**/*.js', '*.js', '**/test/**/*.js'],
    languageOptions: { globals: globals.node },
  },
  // The desktop settings window is a plain browser page (a classic script).
  {
    files: ['apps/desktop/src/settings-window/**/*.js'],
    languageOptions: { globals: globals.browser, sourceType: 'script' },
  },
  // The web app runs in the browser and uses React with JSX.
  {
    files: ['apps/web/**/*.{js,jsx}'],
    plugins: { react, 'react-hooks': reactHooks },
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    settings: { react: { version: 'detect' } },
    rules: {
      ...react.configs.recommended.rules,
      ...react.configs['jsx-runtime'].rules,
      ...reactHooks.configs.recommended.rules,
      'react/prop-types': 'off',
    },
  },
  {
    files: ['apps/web/src/**/*.test.{js,jsx}', 'apps/web/src/setupTests.js'],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
  },
  {
    files: [
      'apps/web/vite.config.js',
      'apps/web/playwright.config.js',
      'apps/web/test/**/*.js',
      'apps/web/e2e/**/*.js',
    ],
    languageOptions: { globals: globals.node },
  },
];
