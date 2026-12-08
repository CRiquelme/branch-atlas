import assert from 'node:assert/strict';
import { parseWorkflowTriggers } from './check-workflow-triggers.mjs';

function assertPasses(source) {
  assert.deepEqual(parseWorkflowTriggers(source), []);
}

function assertFails(source, expectedTrigger) {
  const triggers = parseWorkflowTriggers(source);
  assert.ok(triggers.length > 0, `expected trigger to fail: ${source}`);
  if (expectedTrigger) assert.ok(triggers.includes(expectedTrigger), `expected ${expectedTrigger}`);
}

// Empty trigger map passes.
assertPasses('name: Example\non: {}\njobs: {}');
assertPasses('on: {}\npermissions: {}\n');

// Every trigger type fails, including workflow_dispatch.
const triggerCases = [
  ['workflow_dispatch', 'on:\n  workflow_dispatch:\njobs: {}'],
  ['workflow_dispatch', 'on: workflow_dispatch\njobs: {}'],
  ['workflow_dispatch', 'on: [workflow_dispatch]\njobs: {}'],
  ['workflow_dispatch', '"on":\n  workflow_dispatch:\njobs: {}'],
  ['workflow_dispatch', 'on:\n  workflow_dispatch: {}\njobs: {}'],
  ['push', 'on:\n  push:\njobs: {}'],
  ['push', 'on: push\njobs: {}'],
  ['push', 'on: [push]\njobs: {}'],
  ['push', 'on:\n  "push":\njobs: {}'],
  ['push', "'on':\n  push:\njobs: {}"],
  ['pull_request', 'on:\n  pull_request:\njobs: {}'],
  ['pull_request', 'on: pull_request\njobs: {}'],
  ['pull_request_target', 'on:\n  pull_request_target:\njobs: {}'],
  ['schedule', 'on:\n  schedule:\n    - cron: "0 0 * * *"\njobs: {}'],
  ['workflow_run', 'on:\n  workflow_run:\n    workflows: [CI]\njobs: {}'],
  ['release', 'on:\n  release:\njobs: {}'],
  ['merge_group', 'on:\n  merge_group:\njobs: {}'],
];

for (const [trigger, source] of triggerCases) {
  assertFails(source, trigger);
}

// Inline/list and mixed forms with multiple triggers are also detected.
assert.deepEqual(parseWorkflowTriggers('on: [push, pull_request]\njobs: {}'), [
  'push',
  'pull_request',
]);
assert.deepEqual(
  parseWorkflowTriggers('on:\n  workflow_dispatch:\n  schedule:\n    - cron: "0 0 * * *"'),
  ['workflow_dispatch', 'schedule'],
);

// Malformed declarations fail closed.
for (const source of [
  'on:\n    workflow_dispatch:\njobs: {}',
  'on:\n  push:\non:\n  pull_request:\njobs: {}',
  'on: {push: {branches: [main]}}\njobs: {}',
]) {
  assert.throws(() => parseWorkflowTriggers(source), source);
}

process.stdout.write('Workflow trigger regression tests passed.\n');
