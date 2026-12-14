import assert from 'node:assert/strict';
import { findUiHardcodes } from './check-ui-hardcodes.mjs';

for (const value of [
  '#abc',
  '#aabbcc',
  'rgb(',
  'rgba(',
  'hsl(',
  'hsla(',
  '12px',
  '-1px',
  '0.5rem',
  '2em',
]) {
  assert.equal(
    findUiHardcodes(`.component { color: ${value}; }`, 'features/example.css').length,
    1,
    `The guard must detect ${value}.`,
  );
}

assert.deepEqual(findUiHardcodes('color: #abc; padding: 12px;', 'theme/tokens.css'), []);
assert.deepEqual(findUiHardcodes('@media (max-width: 760px) { .small {} }', 'index.css'), []);
assert.deepEqual(
  findUiHardcodes('@media (min-width: 761px) and (max-width: 1280px) { .medium {} }', 'index.css'),
  [],
);
assert.deepEqual(
  findUiHardcodes('color: var(--accent); padding: var(--space-3);', 'features/example.css'),
  [],
);
process.stdout.write('UI token guard detects every supported literal and allows theme tokens.\n');
