import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const directory = mkdtempSync(join(tmpdir(), "branchatlas-pr-comment-test-"));
const binDirectory = join(directory, "bin");
const eventsPath = join(directory, "events.txt");
const commentPath = join(directory, "comment.txt");
const helperPath = resolve("scripts/post-ci-comment.sh");
const fakePattern = ["00000000", "0000", "4000", "8000", "000000000001"].join("-");
mkdirSync(binDirectory);

writeFileSync(
  join(binDirectory, "gh"),
  `#!/bin/sh
if [ "$1" = "pr" ] && [ "$2" = "view" ]; then
  printf 'view\\n' >> "$EVENTS_FILE"
  printf '%s' "$FAKE_PR_BODY"
elif [ "$1" = "pr" ] && [ "$2" = "comment" ]; then
  printf 'comment\\n' >> "$EVENTS_FILE"
  printf '%s' "$5" > "$COMMENT_FILE"
else
  exit 9
fi
`,
  { mode: 0o755 },
);
writeFileSync(
  join(binDirectory, "node"),
  `#!/bin/sh
printf 'scanner\\n' >> "$EVENTS_FILE"
exec "$REAL_NODE" "$@"
`,
  { mode: 0o755 },
);

function runHelper(body) {
  rmSync(eventsPath, { force: true });
  rmSync(commentPath, { force: true });
  return spawnSync("bash", [helperPath, "42"], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      PATH: `${binDirectory}:${process.env.PATH}`,
      REAL_NODE: process.execPath,
      EVENTS_FILE: eventsPath,
      COMMENT_FILE: commentPath,
      FAKE_PR_BODY: body,
      CI_DURATION_SECONDS: "17",
    },
    encoding: "utf8",
  });
}

try {
  const cleanResult = runHelper("A clean pull request description.");
  assert.equal(cleanResult.status, 0, cleanResult.stderr);
  assert.equal(readFileSync(eventsPath, "utf8"), "view\nscanner\ncomment\n");
  assert.match(readFileSync(commentPath, "utf8"), /^SHA: [0-9a-f]{40}\n/);
  assert.match(readFileSync(commentPath, "utf8"), /\nResultado: VERDE\n/);
  assert.match(readFileSync(commentPath, "utf8"), /\nDuración: 17 s$/);

  const blockedResult = runHelper(`Blocked description: ${fakePattern}`);
  assert.equal(blockedResult.status, 1);
  assert.equal(readFileSync(eventsPath, "utf8"), "view\nscanner\n");
  process.stdout.write("PR comment preflight tests passed (scan-before-post and rejection).\n");
} finally {
  rmSync(directory, { recursive: true, force: true });
}
