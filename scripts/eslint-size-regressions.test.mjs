import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { ESLint } from 'eslint';

const exceptionFile = new URL('../eslint-excepciones-tamaño.json', import.meta.url);
const exceptions = JSON.parse(await readFile(exceptionFile, 'utf8'));
const initialDebt = [
  'apps/web/src/features/creation/CreationDialog.tsx',
  'apps/web/src/features/creation/CreationFields.tsx',
  'apps/web/src/features/projects/hooks/useProjectMutations.test.tsx',
  'apps/web/src/features/tree/BranchNode.tsx',
  'apps/web/src/features/tree/ProjectTreeReady.tsx',
  'apps/web/src/features/workspace/useWorkspace.ts',
];
const committedBaseline = spawnSync('git', ['show', 'HEAD^:eslint-excepciones-tamaño.json'], {
  encoding: 'utf8',
  stdio: ['ignore', 'pipe', 'ignore'],
});
const allowedDebt = new Set(
  committedBaseline.status === 0 ? JSON.parse(committedBaseline.stdout) : initialDebt,
);
const sizeRules = new Set([
  'max-lines',
  'max-lines-per-function',
  'complexity',
  'react/jsx-max-depth',
]);

assert(Array.isArray(exceptions), 'The size exception list must be a JSON array.');
assert(
  exceptions.every((file) => typeof file === 'string'),
  'Every exception must be a file path.',
);
assert.equal(
  new Set(exceptions).size,
  exceptions.length,
  'The size exception list has duplicates.',
);

// Test 1: entries may only disappear compared with the previous committed inventory.
assert(
  exceptions.every((file) => allowedDebt.has(file)),
  'The size exception list may only shrink from the previous committed inventory.',
);

const eslint = new ESLint();
const webConfig = await eslint.calculateConfigForFile(
  'apps/web/src/features/creation/CreationDialog.tsx',
);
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
const results = await eslint.lintFiles(['apps/web/src/**/*.{ts,tsx}']);
const currentViolations = new Set();
for (const result of results) {
  if (result.messages.some((message) => sizeRules.has(message.ruleId))) {
    currentViolations.add(result.filePath.replace(`${process.cwd()}/`, '').replaceAll('\\', '/'));
  }
}

// Test 2: every listed file must still violate a size rule, and every violation must be listed.
for (const file of exceptions) {
  assert(
    currentViolations.has(file),
    `${file} no longer violates a size rule; remove it from the list.`,
  );
}
for (const file of currentViolations) {
  assert(
    exceptions.includes(file),
    `${file} violates a size rule but is missing from the exception list.`,
  );
}

process.stdout.write('Size exception inventory is monotonic and matches current violations.\n');
