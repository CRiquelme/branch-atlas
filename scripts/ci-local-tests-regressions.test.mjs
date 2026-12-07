import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const script = readFileSync('scripts/ci-local.sh', 'utf8');
assert.match(
  script,
  /pnpm --recursive --workspace-concurrency=1 --if-present test/,
  'ci:local must run workspace unit-test suites sequentially to protect worker startup under constrained environments',
);

process.stdout.write('CI local test scheduling regression passed.\n');
