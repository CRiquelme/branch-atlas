import assert from 'node:assert/strict';
import { parseWorkflowTriggers } from './check-workflow-triggers.mjs';

assert.deepEqual(parseWorkflowTriggers('name: Example\non: {}\njobs: {}'), []);
assert.deepEqual(parseWorkflowTriggers('on:\n  workflow_dispatch:\njobs: {}'), [
  'workflow_dispatch',
]);
assert.deepEqual(parseWorkflowTriggers('on: workflow_dispatch\njobs: {}'), ['workflow_dispatch']);
assert.deepEqual(parseWorkflowTriggers('on: [workflow_dispatch]\njobs: {}'), ['workflow_dispatch']);
assert.deepEqual(parseWorkflowTriggers('"on":\n  workflow_dispatch:\njobs: {}'), [
  'workflow_dispatch',
]);

for (const source of [
  'on:\n  push:\njobs: {}',
  'on:\n  pull_request:\njobs: {}',
  'on:\n  "push":\njobs: {}',
  "'on':\n  push:\njobs: {}",
]) {
  assert.ok(parseWorkflowTriggers(source).some((event) => event !== 'workflow_dispatch'));
}

for (const source of [
  'on:\n  workflow_dispatch:\n  schedule:\n    - cron: "0 0 * * *"',
  'on: push\njobs: {}',
  'on:\n    workflow_dispatch:\njobs: {}',
]) {
  assert.throws(() => parseWorkflowTriggers(source));
}

process.stdout.write('Workflow trigger regression tests passed.\n');
