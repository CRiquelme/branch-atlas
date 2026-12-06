import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";

const trackedTaskFiles = execFileSync(
  "git",
  ["ls-files", "-z", "--", "docs/tareas"],
);
assert.equal(
  trackedTaskFiles.length,
  0,
  "docs/tareas must stay outside the Git index",
);

const hookPath = ".githooks/pre-commit";
const hookStats = statSync(hookPath);
assert.ok(hookStats.isFile(), "the pre-commit hook must exist");
assert.ok((hookStats.mode & 0o111) !== 0, "the pre-commit hook must be executable");
const hookContents = readFileSync(hookPath, "utf8");
assert.match(
  hookContents,
  /node\s+scripts\/check-private-patterns\.mjs/,
  "the pre-commit hook must call the private-pattern scanner",
);
assert.match(
  hookContents,
  /scripts\/gitleaks-current-tree\.sh/,
  "the pre-commit hook must call the current-tree gitleaks scan",
);

process.stdout.write("Repository privacy tests passed (task index and pre-commit hook).\n");
