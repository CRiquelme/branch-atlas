import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';

const trackedTaskFiles = execFileSync('git', ['ls-files', '--cached', '-z', '--', 'docs/tareas'])
  .toString('utf8')
  .split('\0')
  .filter(Boolean);
if (trackedTaskFiles.length > 0) {
  const queuePath = 'docs/tareas/cola.md';
  const queueIsTracked = trackedTaskFiles.includes(queuePath);
  const queueContents = existsSync(queuePath) ? readFileSync(queuePath, 'utf8') : null;
  if (queueIsTracked) {
    assert.ok(queueContents !== null, 'tracked task queue must be readable');
  }
  if (queueContents !== null) {
    const referencedTaskFiles = [
      ...queueContents.matchAll(/^\s+archivo:\s*(docs\/tareas\/[^\s]+)\s*$/gm),
    ].map((match) => match[1]);
    const trackedPrompts = trackedTaskFiles.filter((path) => path !== queuePath).sort();
    if (referencedTaskFiles.length > 0) {
      assert.deepEqual(
        trackedPrompts,
        [...new Set(referencedTaskFiles)].sort(),
        'tracked task prompts must be referenced by docs/tareas/cola.md',
      );
    } else {
      const listedTaskIds = new Set(
        [...queueContents.matchAll(/^\|\s*(\d{3})\s*\|/gm)].map((match) => match[1]),
      );
      const unlistedPrompts = trackedPrompts.filter((path) => {
        const taskId = path.match(/^docs\/tareas\/(\d{3})-/)?.[1];
        return !taskId || !listedTaskIds.has(taskId);
      });
      assert.deepEqual(
        unlistedPrompts,
        [],
        'tracked task prompts must have a task row in docs/tareas/cola.md',
      );
    }
  }
}

const hookPath = '.githooks/pre-commit';
const hookStats = statSync(hookPath);
assert.ok(hookStats.isFile(), 'the pre-commit hook must exist');
assert.ok((hookStats.mode & 0o111) !== 0, 'the pre-commit hook must be executable');
const hookContents = readFileSync(hookPath, 'utf8');
assert.match(
  hookContents,
  /node\s+scripts\/check-private-patterns\.mjs/,
  'the pre-commit hook must call the private-pattern scanner',
);
assert.match(
  hookContents,
  /scripts\/gitleaks-current-tree\.sh/,
  'the pre-commit hook must call the current-tree gitleaks scan',
);

process.stdout.write(
  'Repository privacy tests passed (queue-referenced prompts and pre-commit hook).\n',
);
