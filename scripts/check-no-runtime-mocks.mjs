import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceRoots = ['apps/web/src', 'apps/api/src', 'packages/shared/src'].map((p) =>
  path.join(repositoryRoot, p),
);

export function isRuntimeSourceFile(relativePath) {
  const normalized = relativePath.replaceAll('\\', '/');
  if (!/\.(ts|tsx|js|mjs|cjs)$/u.test(normalized)) return false;
  if (/\.test\.(ts|tsx|js|mjs|cjs)$/u.test(normalized)) return false;
  if (/\.spec\.(ts|tsx|js|mjs|cjs)$/u.test(normalized)) return false;
  if (/(^|\/)__tests__\//u.test(normalized)) return false;
  if (/(^|\/)fixtures\//u.test(normalized)) return false;
  if (/(^|\/)e2e\//u.test(normalized)) return false;
  return true;
}

export function findRuntimeMockViolations(relativePath, source) {
  const normalized = relativePath.replaceAll('\\', '/');
  if (!isRuntimeSourceFile(normalized)) return [];
  const violations = [];
  const segments = normalized.split('/');
  if (segments.some((segment) => /(^|[._-])mocks?([._-]|$)/iu.test(segment))) {
    violations.push(`${normalized}: mock-named file is not allowed outside tests/fixtures`);
  }
  const patterns = [
    { re: /\bvi\.mock\s*\(/gu, label: 'vi.mock()' },
    { re: /\bjest\.mock\s*\(/gu, label: 'jest.mock()' },
    { re: /\bvi\.doMock\s*\(/gu, label: 'vi.doMock()' },
    { re: /from\s+['"][^'"]*__mocks__[^'"]*['"]/gu, label: '__mocks__ import' },
  ];
  for (const { re, label } of patterns) {
    for (const match of source.matchAll(re)) {
      const line = source.slice(0, match.index).split('\n').length;
      violations.push(`${normalized}:${line}: ${label} is not allowed outside tests/fixtures`);
    }
  }
  return violations;
}

async function listFiles(directory) {
  try {
    const entries = await readdir(directory, { withFileTypes: true });
    const nested = await Promise.all(
      entries.map(async (entry) => {
        const fullPath = path.join(directory, entry.name);
        if (entry.isDirectory()) return listFiles(fullPath);
        return [fullPath];
      }),
    );
    return nested.flat();
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT') return [];
    throw error;
  }
}

async function main() {
  const violations = [];
  for (const root of sourceRoots) {
    const files = await listFiles(root);
    for (const file of files) {
      const relative = path.relative(repositoryRoot, file);
      const source = await readFile(file, 'utf8');
      violations.push(...findRuntimeMockViolations(relative, source));
    }
  }
  if (violations.length > 0) {
    process.stderr.write(
      `Runtime mock usage is not allowed outside tests/fixtures:\n${violations.join('\n')}\n`,
    );
    process.exitCode = 1;
    return;
  }
  process.stdout.write('No runtime mocks outside tests/fixtures.\n');
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  await main();
}
