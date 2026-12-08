import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const script = readFileSync('scripts/ci-local.sh', 'utf8');
const playwrightConfig = readFileSync('apps/web/playwright.config.ts', 'utf8');
assert.match(
  script,
  /pnpm --recursive --workspace-concurrency=1 --if-present test/,
  'ci:local must run workspace unit-test suites sequentially to protect worker startup under constrained environments',
);
assert.match(
  playwrightConfig,
  /\.\.\.\(process\.env\.CI\s*\?\s*\{\s*workers:\s*1\s*\}\s*:\s*\{\}\)/,
  'Playwright must use one worker in constrained CI runs to keep API requests within their timeouts.',
);
assert.match(
  script,
  /source scripts\/ci-local-lock\.sh/,
  'ci:local must serialize runs across clones with the same Git remote',
);
assert.match(
  script,
  /CI_LOCAL_FORCE_LOCAL:-[\s\S]*command -v docker/,
  'ci:local must allow an explicit local E2E path when Docker builds are contended.',
);
assert.match(
  script,
  /local_playwright_version=.*playwright --version[\s\S]*Version 1\.65\.2[\s\S]*pnpm --filter @branchatlas\/web test:e2e/,
  'ci:local must run E2E locally with the pinned Playwright version when Docker is unavailable',
);
assert.match(
  script,
  /\$\{UPDATE_VISUAL_BASELINES:-\}/,
  'The local E2E fallback must work when snapshot updates are not requested.',
);
assert.match(
  script,
  /docker run --rm --user "\$\(id -u\):\$\(id -g\)"[\s\S]*uid=\$\(id -u\),gid=\$\(id -g\)[\s\S]*pnpm install --frozen-lockfile --store-dir=\/opt\/branchatlas-pnpm-store/,
  'The container E2E path must own its worktree files and use a writable pnpm store.',
);
assert.match(
  script,
  /docker run[\s\S]*pnpm install --frozen-lockfile --store-dir=\/opt\/branchatlas-pnpm-store/,
  'The Docker E2E path must install dependencies with a frozen lockfile.',
);
assert.match(
  script,
  /else\n\s+pnpm install --frozen-lockfile\n\s+local_playwright_version=/,
  'The local E2E path must install dependencies with a frozen lockfile when Docker is unavailable.',
);
assert.match(
  script,
  /\nfi\n+git diff --exit-code -- pnpm-lock\.yaml\n/,
  'ci:local must fail when frozen installation changes the lockfile in either E2E mode.',
);
assert.match(
  JSON.parse(readFileSync('apps/web/package.json', 'utf8')).scripts['test:coverage'],
  /pnpm --filter @branchatlas\/shared build && vitest run --coverage/,
  'Coverage must build the shared workspace dependency before running web tests.',
);
assert.match(
  readFileSync('scripts/ci-playwright.Dockerfile', 'utf8'),
  /mkdir -p \/opt\/branchatlas-pnpm-store[\s\S]*chmod 1777 \/opt\/branchatlas-pnpm-store/,
  'The pinned Playwright image must provide a pnpm store writable by the invoking user.',
);
assert.match(
  script,
  /sock\.bind\(\("127\.0\.0\.1", 0\)\)[\s\S]*export API_PORT="\$api_port" WEB_PORT="\$web_port"/,
  'The local E2E fallback must avoid ports already used by development servers.',
);

const tempDir = mkdtempSync(join(tmpdir(), 'branchatlas-ci-lock-'));
const repoDirs = [join(tempDir, 'repo-one'), join(tempDir, 'repo-two')];
const lockScriptPath = join(process.cwd(), 'scripts/ci-local-lock.sh');
const eventsPath = join(tempDir, 'events.log');
for (const repoDir of repoDirs) {
  mkdirSync(repoDir);
  execFileSync('git', ['init', '--quiet'], { cwd: repoDir });
  execFileSync('git', ['remote', 'add', 'origin', 'https://example.test/branchatlas.git'], {
    cwd: repoDir,
  });
}
const runCriticalSection = (repoDir, name) =>
  new Promise((resolve, reject) => {
    const child = spawn(
      'bash',
      [
        '-c',
        `source "$CI_LOCAL_LOCK_SCRIPT"; printf 'start ${name}\\n' >> "$CI_LOCK_TEST_EVENTS"; sleep 0.2; printf 'end ${name}\\n' >> "$CI_LOCK_TEST_EVENTS"`,
      ],
      {
        cwd: repoDir,
        env: {
          ...process.env,
          CI_LOCAL_LOCK_SCRIPT: lockScriptPath,
          CI_LOCK_TEST_EVENTS: eventsPath,
        },
      },
    );
    child.once('error', reject);
    child.once('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`CI lock fixture ${name} exited with code ${code}.`));
    });
  });

try {
  await Promise.all([
    runCriticalSection(repoDirs[0], 'one'),
    runCriticalSection(repoDirs[1], 'two'),
  ]);
  const events = readFileSync(eventsPath, 'utf8').trim().split('\n');
  assert(
    JSON.stringify(events) === JSON.stringify(['start one', 'end one', 'start two', 'end two']) ||
      JSON.stringify(events) === JSON.stringify(['start two', 'end two', 'start one', 'end one']),
    `Concurrent ci:local critical sections overlapped: ${events.join(', ')}`,
  );
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}

process.stdout.write('CI local scheduling regressions passed.\n');
