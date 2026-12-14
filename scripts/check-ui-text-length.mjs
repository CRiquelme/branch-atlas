import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceRoot = path.join(repositoryRoot, 'apps/web/src');
const limit = 120;
const literalPattern =
  /'([^'\\]*(?:\\.[^'\\]*)*)'|"([^"\\]*(?:\\.[^"\\]*)*)"|`([^`\\]*(?:\\.[^`\\]*)*)`/gu;

export function findLongVisibleText(source, filename, exceptions = []) {
  const allowed = new Set(
    exceptions.filter((entry) => entry.file === filename).map((entry) => entry.value),
  );
  return [...source.matchAll(literalPattern)]
    .map((match) => {
      const value = match[1] ?? match[2] ?? match[3] ?? '';
      return {
        value,
        line: source.slice(0, match.index).split('\n').length,
      };
    })
    .filter(({ value }) => value.length > limit && !allowed.has(value));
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
  if (!/\.(ts|tsx)$/u.test(filename)) return false;
  if (/\.test\.(ts|tsx)$/u.test(filename)) return false;
  if (/\.d\.ts$/u.test(filename)) return false;
  return true;
}

async function main() {
  const exceptionsPath = path.join(repositoryRoot, 'scripts/ui-text-length-exceptions.json');
  const exceptions = JSON.parse(await readFile(exceptionsPath, 'utf8'));
  if (!Array.isArray(exceptions)) {
    throw new Error('ui-text-length-exceptions.json must be an array.');
  }

  const files = (await listFiles(sourceRoot)).filter(isSourceFile);
  const violations = [];
  for (const filename of files) {
    const relative = path.relative(sourceRoot, filename).replaceAll('\\', '/');
    const source = await readFile(filename, 'utf8');
    for (const { value, line } of findLongVisibleText(source, relative, exceptions)) {
      violations.push(
        `${path.relative(repositoryRoot, filename)}:${line}: visible text has ${value.length} chars (max ${limit})`,
      );
    }
  }

  if (violations.length) {
    process.stderr.write(
      `Visible UI text longer than ${limit} chars found. Move real data to an explicit exception or shorten the copy:\n${violations.join('\n')}\n`,
    );
    process.exitCode = 1;
  } else {
    process.stdout.write(`No visible UI text longer than ${limit} chars outside exceptions.\n`);
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  await main();
}
