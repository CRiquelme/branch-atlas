import assert from 'node:assert/strict';
import { findLongVisibleText } from './check-ui-text-length.mjs';

const longText = 'A'.repeat(121);
const okText = 'A'.repeat(120);

// Positive: detects long visible text.
assert.deepEqual(findLongVisibleText(`export const m = '${longText}';`, 'i18n/es.ts'), [
  { value: longText, line: 1 },
]);

// Negative: exact limit is allowed.
assert.deepEqual(findLongVisibleText(`export const m = '${okText}';`, 'i18n/es.ts'), []);

// Negative: explicit real-data exception is allowed and scoped to file.
const exceptions = [{ file: 'i18n/es.ts', value: longText, reason: 'real data sample' }];
assert.deepEqual(
  findLongVisibleText(`export const m = '${longText}';`, 'i18n/es.ts', exceptions),
  [],
);
assert.deepEqual(
  findLongVisibleText(`export const m = '${longText}';`, 'features/other.ts'),
  [{ value: longText, line: 1 }],
  'An exception must not hide the same text in a different file.',
);

process.stdout.write('UI text-length guard detects long prose and honors explicit exceptions.\n');
