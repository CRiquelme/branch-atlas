import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { detectPrivatePatterns, findTrackedTaskDocs } from './check-private-patterns.mjs';

const uuid = ['00000000', '0000', '4000', '8000', '000000000001'].join('-');
const hostname = ['sample-host', 'ts', 'net'].join('.');
const ip = (...octets) => octets.join('.');
const t3Identifier = ['mcp', 'sample'].join(':');
const homePath = ['', 'home', 'sample-user', 'repo'].join('/');
const windowsPath = ['C:', 'Users', 'SampleUser', 'repo'].join('\\');
const desktopName = ['DESKTOP', 'SAMPLE'].join('-');
const tokenAssignment = ['token', '=', 'sample-value'].join('');

const fixtures = [
  { rule: 'uuid-value', positive: uuid, negative: 'not-an-id' },
  {
    rule: 'tailscale-hostname',
    positive: hostname,
    negative: ['sample-host', 'example', 'org'].join('.'),
  },
  {
    rule: 'carrier-grade-ipv4',
    positive: ip(100, 64, 1, 2),
    negative: ip(100, 63, 255, 255),
  },
  {
    rule: 'private-ipv4-10',
    positive: ip(10, 1, 2, 3),
    negative: ip(11, 1, 2, 3),
  },
  {
    rule: 'private-ipv4-172',
    positive: ip(172, 20, 2, 3),
    negative: ip(172, 15, 255, 255),
  },
  {
    rule: 'private-ipv4-192',
    positive: ip(192, 168, 2, 3),
    negative: ip(192, 167, 2, 3),
  },
  {
    rule: 'token-assignment',
    positive: tokenAssignment,
    negative: ['token', ':', 'sample-value'].join(''),
  },
  {
    rule: 't3-identifier',
    positive: t3Identifier,
    negative: ['thread', '-', 'sample'].join(''),
  },
  { rule: 'home-user-path', positive: homePath, negative: '/workspace/repo' },
  {
    rule: 'windows-user-path',
    positive: windowsPath,
    negative: ['D:', 'Projects', 'repo'].join('\\'),
  },
  {
    rule: 'workstation-hostname',
    positive: desktopName,
    negative: ['LAPTOP', 'SAMPLE'].join('-'),
  },
];

function runGitleaks(sample) {
  const directory = mkdtempSync(join(tmpdir(), 'branchatlas-pattern-test-'));
  try {
    writeFileSync(join(directory, 'sample.txt'), sample);
    return spawnSync('gitleaks', ['dir', '--no-banner', '--config', '.gitleaks.toml', directory], {
      encoding: 'utf8',
      stdio: 'ignore',
    });
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

for (const { rule, positive, negative } of fixtures) {
  assert.ok(
    detectPrivatePatterns(positive).includes(rule),
    `expected ${rule} to reject its positive fixture`,
  );
  assert.equal(runGitleaks(positive).status, 1, `gitleaks should reject ${rule}`);
  assert.deepEqual(detectPrivatePatterns(negative), [], `${rule} negative fixture`);
  assert.equal(runGitleaks(negative).status, 0, `gitleaks should allow ${rule}`);
}

const taskDocDir = mkdtempSync(join(tmpdir(), 'branchatlas-task-doc-test-'));
try {
  spawnSync('git', ['init'], { cwd: taskDocDir, stdio: 'ignore' });
  spawnSync('git', ['config', 'user.email', 'test@example.com'], {
    cwd: taskDocDir,
    stdio: 'ignore',
  });
  spawnSync('git', ['config', 'user.name', 'Test'], { cwd: taskDocDir, stdio: 'ignore' });
  const tasksDir = join(taskDocDir, 'docs', 'tareas');
  spawnSync('mkdir', ['-p', tasksDir]);
  writeFileSync(join(tasksDir, 'cola.md'), 'cola local\n');
  spawnSync('git', ['add', '-f', 'docs/tareas/cola.md'], { cwd: taskDocDir, stdio: 'ignore' });
  const tracked = findTrackedTaskDocs(taskDocDir);
  assert.deepEqual(tracked, ['docs/tareas/cola.md'], 'tracked task docs must be rejected');
  const scan = spawnSync(
    process.execPath,
    [join(process.cwd(), 'scripts/check-private-patterns.mjs')],
    {
      cwd: taskDocDir,
      encoding: 'utf8',
    },
  );
  assert.notEqual(scan.status, 0, 'scanner must fail when docs/tareas is tracked');
  assert.match(`${scan.stderr}\n${scan.stdout}`, /tracked-task-doc/);
} finally {
  rmSync(taskDocDir, { recursive: true, force: true });
}

process.stdout.write(
  `Private pattern tests passed (${fixtures.length} positive/negative fixture pairs against both scanners).\n`,
);
