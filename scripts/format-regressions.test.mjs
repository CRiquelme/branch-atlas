import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const fixturePath = join(root, '.format-check-regression-fixture.js');
const fixtureContent = 'const value = "not formatted";\n';
assert.equal(existsSync(fixturePath), false, 'format regression fixture already exists');

try {
  writeFileSync(fixturePath, fixtureContent);
  const ciResult = spawnSync('pnpm', ['ci:local'], {
    cwd: root,
    env: { ...process.env, CI: 'true', PR_NUMBER: '', CI_LOCAL_TEST_SKIP_LOCK: '1' },
    encoding: 'utf8',
  });
  assert.notEqual(ciResult.status, 0, 'ci:local should fail when a source file is unformatted');
  assert.match(
    `${ciResult.stdout}\n${ciResult.stderr}`,
    /\.format-check-regression-fixture\.js/,
    'ci:local should fail at format:check and identify the malformed fixture',
  );
  assert.equal(
    readFileSync(fixturePath, 'utf8'),
    fixtureContent,
    'format:check must not rewrite files',
  );
} finally {
  rmSync(fixturePath, { force: true });
}

const directory = mkdtempSync(join(tmpdir(), 'branchatlas-lint-staged-test-'));
const binDirectory = join(directory, 'bin');
const recordPath = join(directory, 'prettier-args.txt');
const packageJson = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const lintStagedPath = resolve(root, 'node_modules/.bin/lint-staged');

function git(cwd, ...args) {
  const result = spawnSync('git', args, { cwd, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
}

try {
  mkdirSync(binDirectory);
  writeFileSync(
    join(directory, 'package.json'),
    JSON.stringify({ 'lint-staged': packageJson['lint-staged'] }),
  );
  writeFileSync(join(directory, 'staged.js'), 'const staged = true;\n');
  git(directory, 'init', '--quiet');
  git(
    directory,
    '-c',
    'user.name=Test',
    '-c',
    'user.email=test@example.invalid',
    'add',
    'package.json',
    'staged.js',
  );
  git(
    directory,
    '-c',
    'user.name=Test',
    '-c',
    'user.email=test@example.invalid',
    'commit',
    '--quiet',
    '-m',
    'fixture',
  );
  writeFileSync(join(directory, 'staged.js'), 'const staged = false;\n');
  writeFileSync(join(directory, 'unstaged.js'), 'const unstaged=true\n');
  git(directory, 'add', 'staged.js');
  const prettierPath = join(binDirectory, 'prettier');
  writeFileSync(prettierPath, '#!/bin/sh\nprintf "%s\\n" "$@" > "$PRETTIER_ARGS_FILE"\n', {
    mode: 0o755,
  });

  const lintResult = spawnSync(lintStagedPath, ['--config', 'package.json'], {
    cwd: directory,
    env: {
      ...process.env,
      PATH: `${binDirectory}:${process.env.PATH}`,
      PRETTIER_ARGS_FILE: recordPath,
    },
    encoding: 'utf8',
  });
  assert.equal(lintResult.status, 0, `${lintResult.stdout}\n${lintResult.stderr}`);
  const prettierArgs = readFileSync(recordPath, 'utf8').trim().split('\n');
  assert.deepEqual(prettierArgs.slice(0, -1), ['--check']);
  assert.equal(basename(prettierArgs.at(-1)), 'staged.js');
  assert.ok(!prettierArgs.includes('unstaged.js'), 'lint-staged must not pass unstaged files');
} finally {
  rmSync(directory, { recursive: true, force: true });
}

process.stdout.write('Format and lint-staged regression tests passed.\n');
