import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceRoot = path.join(repositoryRoot, 'apps/web/src');
const allowedFiles = new Set(['theme/tokens.css']);
const literalPattern =
  /#[\da-f]{3,8}\b|\b(?:rgba?|hsla?)\s*\(|(?<![\w-])(?:-\d+|\d+)(?:\.\d+)?(?:px|rem|em)\b/giu;

export function findUiHardcodes(source, filename) {
  if (allowedFiles.has(filename.replaceAll('\\', '/'))) return [];
  // CSS custom properties cannot be used in media conditions; these are the theme breakpoints.
  const checkedSource =
    filename.replaceAll('\\', '/') === 'index.css'
      ? source
          .replace(/@media\s*\(max-width:\s*760px\)/gu, '')
          .replace(/@media\s*\(min-width:\s*761px\)\s*and\s*\(max-width:\s*1280px\)/gu, '')
      : source;
  return [...checkedSource.matchAll(literalPattern)].map((match) => ({
    value: match[0],
    line: checkedSource.slice(0, match.index).split('\n').length,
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

const files = await listFiles(sourceRoot);
const violations = [];
for (const filename of files) {
  const relative = path.relative(sourceRoot, filename).replaceAll('\\', '/');
  if (allowedFiles.has(relative)) continue;
  const source = await readFile(filename, 'utf8');
  violations.push(
    ...findUiHardcodes(source, relative).map(
      ({ value, line }) => `${path.relative(repositoryRoot, filename)}:${line}: ${value}`,
    ),
  );
}

if (violations.length) {
  process.stderr.write(
    `Hardcoded UI color/size values found outside theme tokens:\n${violations.join('\n')}\n`,
  );
  process.exitCode = 1;
} else {
  process.stdout.write('No hardcoded UI colors or sizes outside theme tokens.\n');
}
