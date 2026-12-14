import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceRoot = path.join(repositoryRoot, 'apps/web/src');
const primaryPattern = /<Button\b[^>]*\bvariant=(?:"primary"|'primary'|\{["']primary["']\})/gu;

export function findPrimaryButtons(source) {
  return [...source.matchAll(primaryPattern)].map((match) => ({
    line: source.slice(0, match.index).split('\n').length,
  }));
}

export function checkPrimaryButtons(source, filename, exceptions = []) {
  const allowed = exceptions.some((entry) => entry.file === filename);
  const matches = findPrimaryButtons(source);
  if (allowed || matches.length <= 1) return [];
  return matches.map(({ line }) => ({
    line,
    count: matches.length,
  }));
}

async function listFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const fullPath = path.join(directory, entry.name);
      if (entry.isDirectory()) return listFiles(fullPath);
      return [fullPath];
    }),
  );
  return nested.flat();
}

function isSourceFile(filename) {
  return (
    /\.(ts|tsx)$/u.test(filename) &&
    !/\.test\.(ts|tsx)$/u.test(filename) &&
    !/\.d\.ts$/u.test(filename)
  );
}

async function main() {
  const exceptionsPath = path.join(repositoryRoot, 'scripts/ui-primary-button-exceptions.json');
  const exceptions = JSON.parse(await readFile(exceptionsPath, 'utf8'));
  if (!Array.isArray(exceptions)) {
    throw new Error('ui-primary-button-exceptions.json must be an array.');
  }

  const files = (await listFiles(sourceRoot)).filter(isSourceFile);
  const violations = [];
  for (const filename of files) {
    const relative = path.relative(sourceRoot, filename).replaceAll('\\', '/');
    const source = await readFile(filename, 'utf8');
    for (const violation of checkPrimaryButtons(source, relative, exceptions)) {
      violations.push(
        `${path.relative(repositoryRoot, filename)}:${violation.line}: screen file has ${violation.count} primary buttons (max 1)`,
      );
    }
  }

  if (violations.length) {
    process.stderr.write(
      `More than one primary button found in a screen file:\n${violations.join('\n')}\n`,
    );
    process.exitCode = 1;
  } else {
    process.stdout.write('No screen file contains more than one primary button.\n');
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  await main();
}
