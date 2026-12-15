import eslint from '@eslint/js';
import { fixupPluginRules } from '@eslint/compat';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactPlugin from 'eslint-plugin-react';
import tseslint from 'typescript-eslint';
import { guardrailPlugin } from './eslint/rules/guardrails.mjs';
import eslintConfigPrettier from 'eslint-config-prettier/flat';

export default tseslint.config(
  {
    ignores: [
      '.agents/skills/**',
      '**/dist/**',
      '**/node_modules/**',
      '**/coverage/**',
      '**/test-results/**',
      '**/playwright-report/**',
    ],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{js,mjs,cjs,ts,tsx}'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
    rules: { 'no-console': ['error', { allow: ['warn', 'error'] }] },
  },
  {
    files: ['apps/web/src/**/*.{ts,tsx}'],
    plugins: {
      'react-hooks': reactHooks,
      react: fixupPluginRules(reactPlugin),
      guardrails: guardrailPlugin,
    },
    settings: { react: { version: 'detect' } },
    rules: {
      ...reactHooks.configs.flat.recommended.rules,
      'guardrails/no-types-outside-central': 'error',
      'guardrails/no-hardcoded-ui-text': 'error',
      'guardrails/no-block-jsx-handlers': 'error',
      'guardrails/no-paired-and': 'error',
      'guardrails/no-trivial-component': 'error',
      'max-lines': ['warn', { max: 150, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': ['warn', { max: 60, skipBlankLines: true, skipComments: true }],
      complexity: ['warn', 10],
      'react/jsx-max-depth': ['error', { max: 5 }],
      'react/no-multi-comp': ['error', { ignoreStateless: false }],
      'react/jsx-key': 'error',
    },
  },
  {
    files: ['apps/web/src/components/ui/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: '@tanstack/react-query', message: 'Importa datos mediante hooks de feature.' },
          ],
          patterns: [
            { group: ['**/lib/api*'] },
            { group: ['@/lib/api*'] },
            {
              group: ['../../*'],
              message: 'Usa alias @/ para imports que suben dos o más niveles.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['apps/web/src/**/*.{ts,tsx}'],
    ignores: ['apps/web/src/components/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/components/ui/*', '!@/components/ui/index', '!@/components/ui/index.js'],
              message: 'Importa primitivas UI desde @/components/ui/index.js.',
            },
            {
              group: ['../components/ui/*'],
              message: 'Importa primitivas UI desde @/components/ui/index.js.',
            },
            {
              group: ['../../*'],
              message: 'Usa alias @/ para imports que suben dos o más niveles.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['apps/web/src/components/**/*.{ts,tsx}'],
    ignores: ['apps/web/src/components/ui/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: '@tanstack/react-query', message: 'Importa datos mediante hooks de feature.' },
          ],
          patterns: [
            { group: ['**/lib/api*'] },
            { group: ['@/lib/api*'] },
            {
              group: ['@/components/ui/*', '!@/components/ui/index', '!@/components/ui/index.js'],
              message: 'Importa primitivas UI desde @/components/ui/index.js.',
            },
            {
              group: ['../components/ui/*'],
              message: 'Importa primitivas UI desde @/components/ui/index.js.',
            },
            {
              group: ['../../*'],
              message: 'Usa alias @/ para imports que suben dos o más niveles.',
            },
          ],
        },
      ],
    },
  },
  {
    files: [
      'apps/web/src/components/ui/button.tsx',
      'apps/web/src/components/ui/dialog.tsx',
      'apps/web/src/components/ui/card.tsx',
      'apps/web/src/components/ui/input.tsx',
    ],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: '@tanstack/react-query', message: 'Importa datos mediante hooks de feature.' },
          ],
          patterns: [{ group: ['**/lib/api*'] }, { group: ['@/lib/api*'] }],
        },
      ],
    },
  },
  {
    files: ['apps/web/src/theme/index.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/components/ui/*', '!@/components/ui/index', '!@/components/ui/index.js'],
              message: 'Importa primitivas UI desde @/components/ui/index.js.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['apps/web/src/types/index.ts'],
    rules: { 'max-lines': ['warn', { max: 180, skipBlankLines: true, skipComments: true }] },
  },
  eslintConfigPrettier,
);
