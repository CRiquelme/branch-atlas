import test from 'node:test';
import assert from 'node:assert/strict';
import { findRuntimeMockViolations, isRuntimeSourceFile } from './check-no-runtime-mocks.mjs';

test('flags vi.mock in runtime source', () => {
  assert.deepEqual(findRuntimeMockViolations('apps/web/src/lib/api.ts', "vi.mock('./x')"), [
    'apps/web/src/lib/api.ts:1: vi.mock() is not allowed outside tests/fixtures',
  ]);
});

test('allows mocks inside tests', () => {
  assert.equal(isRuntimeSourceFile('apps/web/src/lib/api.test.ts'), false);
  assert.deepEqual(findRuntimeMockViolations('apps/web/src/lib/api.test.ts', "vi.mock('./x')"), []);
});

test('allows mocks inside fixtures', () => {
  assert.deepEqual(
    findRuntimeMockViolations('apps/api/src/fixtures/cola.ts', 'export const mock = 1'),
    [],
  );
});

test('flags mock-named runtime files', () => {
  assert.deepEqual(findRuntimeMockViolations('apps/api/src/runtime-mock.ts', 'export {}'), [
    'apps/api/src/runtime-mock.ts: mock-named file is not allowed outside tests/fixtures',
  ]);
});
