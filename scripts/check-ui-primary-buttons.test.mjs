import assert from 'node:assert/strict';
import { checkPrimaryButtons } from './check-ui-primary-buttons.mjs';

// Positive: detects more than one primary button in the same screen file.
const twoPrimaries = `
export function Screen() {
  return <>
    <Button variant="primary">Save</Button>
    <Button variant="primary">Publish</Button>
  </>;
}
`;
const violations = checkPrimaryButtons(twoPrimaries, 'features/example.tsx');
assert.equal(violations.length, 2);
assert.equal(violations[0].count, 2);

// Negative: a single primary button is allowed.
const onePrimary = `
export function Screen() {
  return <>
    <Button variant="primary">Save</Button>
    <Button variant="secondary">Cancel</Button>
  </>;
}
`;
assert.deepEqual(checkPrimaryButtons(onePrimary, 'features/example.tsx'), []);

// Negative: explicit exception is allowed (reviewable).
assert.deepEqual(
  checkPrimaryButtons(twoPrimaries, 'features/example.tsx', [
    { file: 'features/example.tsx', reason: 'composed screen' },
  ]),
  [],
);

process.stdout.write(
  'UI primary-button guard detects multiple primary buttons and honors explicit exceptions.\n',
);
