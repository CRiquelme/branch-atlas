import { Linter } from 'eslint';
import { fixupPluginRules } from '@eslint/compat';
import reactPlugin from 'eslint-plugin-react';
import { parser } from 'typescript-eslint';
import { guardrailPlugin } from '../eslint/rules/guardrails.mjs';

const linter = new Linter();
const config = [
  {
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: { parser },
    plugins: { guardrails: guardrailPlugin, react: fixupPluginRules(reactPlugin) },
    settings: { react: { version: '19.0' } },
    rules: {
      'guardrails/no-types-outside-central': 'error',
      'guardrails/no-hardcoded-ui-text': 'error',
      'guardrails/no-block-jsx-handlers': 'error',
      'guardrails/no-paired-and': 'error',
      'guardrails/no-trivial-component': 'error',
      'max-lines': ['error', { max: 150 }],
      'max-lines-per-function': ['error', { max: 60 }],
      complexity: ['error', 10],
      'react/jsx-max-depth': ['error', { max: 5 }],
      'react/no-multi-comp': ['error', { ignoreStateless: false }],
      'react/jsx-key': 'error',
      'no-restricted-imports': [
        'error',
        {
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
];
const tooLong =
  'function Large() {\n' +
  Array.from({ length: 124 }, (_, i) => '  const value' + i + ' = ' + i + ';').join('\n') +
  '\n  return null;\n}';
const tooManyFileLines = Array.from({ length: 151 }, () => '// line').join('\n');
const tooComplex =
  'function Branches(value) {\n' +
  Array.from({ length: 14 }, (_, i) => '  if (value === ' + i + ') return ' + i + ';').join('\n') +
  '\n  return -1;\n}';
const cases = [
  ['max-lines', tooManyFileLines, 'apps/web/src/features/file-too-long.ts'],
  ['guardrails/no-types-outside-central', 'type Local = string;', 'apps/web/src/features/x.ts'],
  [
    'guardrails/no-hardcoded-ui-text',
    'export const View = () => <p>Literal text</p>;',
    'apps/web/src/features/x.tsx',
  ],
  [
    'guardrails/no-block-jsx-handlers',
    'export const View = () => <button onClick={() => { save(); }} />;',
    'apps/web/src/features/x.tsx',
  ],
  [
    'guardrails/no-paired-and',
    'export const View = ({open}) => <>{open && <div />}</>;',
    'apps/web/src/features/x.tsx',
  ],
  [
    'guardrails/no-trivial-component',
    'export function Wrapper() { return <div>Static</div>; }',
    'apps/web/src/features/x.tsx',
  ],
  ['max-lines-per-function', tooLong, 'apps/web/src/features/large.ts'],
  ['complexity', tooComplex, 'apps/web/src/features/complex.ts'],
  [
    'react/jsx-max-depth',
    'export const Deep = () => <a><b><c><d><e><f><g /></f></e></d></c></b></a>;',
    'apps/web/src/features/deep.tsx',
  ],
  [
    'react/no-multi-comp',
    'export function First(){return <div/>;} export function Second(){return <span/>;}',
    'apps/web/src/features/multi.tsx',
  ],
  [
    'react/jsx-key',
    'const rows=[1]; export const List=()=> <>{rows.map((row)=><span>{row}</span>)}</>;',
    'apps/web/src/features/list.tsx',
  ],
  [
    'no-restricted-imports',
    "import { api } from '@/lib/api*.js'; export const value=api;",
    'apps/web/src/components/card.ts',
  ],
  [
    'no-restricted-imports',
    "import { Button } from '@/components/ui/button.js';",
    'apps/web/src/features/tree/Example.tsx',
  ],
  [
    'no-restricted-imports',
    "import { Button } from '../components/ui/button.js';",
    'apps/web/src/ui/button.tsx',
  ],
  [
    'no-restricted-imports',
    "import { messages } from '../../i18n/es.js';",
    'apps/web/src/features/tree/Example.tsx',
  ],
];
for (const [rule, code, file] of cases) {
  const messages = linter.verify(code, config, file);
  if (!messages.some((message) => message.ruleId === rule)) {
    throw new Error('Rule did not reject its violation fixture: ' + rule);
  }
}
for (const file of [
  'apps/web/src/types/index.ts',
  'apps/web/src/types/tree-view.types.ts',
  'src/types/index.ts',
]) {
  const messages = linter.verify('export type Central = string;', config, file);
  if (messages.some((message) => message.ruleId === 'guardrails/no-types-outside-central')) {
    throw new Error(
      'Central types file should be allowed from either lint working directory: ' + file,
    );
  }
}
for (const [code, file] of [
  ["import { Button } from '@/components/ui/index.js';", 'apps/web/src/features/tree/Example.tsx'],
  ["import { x } from '../sibling.js';", 'apps/web/src/features/tree/Example.tsx'],
  ["import { theme } from '@/theme/index.js';", 'apps/web/src/features/tree/Example.tsx'],
]) {
  const messages = linter.verify(code, config, file);
  if (messages.some((message) => message.ruleId === 'no-restricted-imports')) {
    throw new Error('Allowed import was rejected: ' + code);
  }
}
process.stdout.write('All ESLint guards reject their violation fixtures.\n');
