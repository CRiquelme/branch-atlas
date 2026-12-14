import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ESLint } from 'eslint';

const obsoleteExceptionFile = new URL('../eslint-excepciones-tamaño.json', import.meta.url);
await assert.rejects(readFile(obsoleteExceptionFile), { code: 'ENOENT' });

const eslint = new ESLint();
const webConfig = await eslint.calculateConfigForFile(
  'apps/web/src/features/creation/CreationDialog.tsx',
);
const typesConfig = await eslint.calculateConfigForFile('apps/web/src/types/index.ts');
const globalRules = [
  ['max-lines', 150, 1],
  ['max-lines-per-function', 60, 1],
  ['complexity', 10, 1],
  ['react/jsx-max-depth', 5, 2],
];
for (const [rule, maximum, severity] of globalRules) {
  const [configuredSeverity, configuredOptions] = webConfig.rules[rule];
  const configuredMaximum = rule === 'complexity' ? configuredOptions : configuredOptions?.max;
  assert.equal(configuredSeverity, severity, `${rule} has the wrong severity.`);
  assert.equal(configuredMaximum, maximum, `${rule} has the wrong threshold.`);
}
const sizeRules = new Set([
  'max-lines',
  'max-lines-per-function',
  'complexity',
  'react/jsx-max-depth',
]);
const results = await eslint.lintFiles(['apps/web/src/**/*.{ts,tsx}']);
const violations = results.flatMap((result) =>
  result.messages
    .filter((message) => sizeRules.has(message.ruleId))
    .map((message) => `${result.filePath}: ${message.ruleId}`),
);
assert.deepEqual(
  violations,
  [],
  `No frontend size exceptions are allowed:\n${violations.join('\n')}`,
);
assert.equal(
  typesConfig.rules['max-lines'][1].max,
  180,
  'Central frontend types have a bounded line budget.',
);
process.stdout.write('Global size rules remain enabled and the exception inventory is absent.\n');
