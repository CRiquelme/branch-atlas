import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SKIP_FILES = new Set(['button.tsx', 'dialog.tsx', 'card.tsx', 'input.tsx']);

export function shouldSkipFile(filePath) {
  return SKIP_FILES.has(path.basename(filePath));
}

export function resolveAliasImport(filePath, specifier, srcRoot) {
  if (!specifier.startsWith('../')) return null;
  const match = specifier.match(/^((?:\.\.\/)+)(.+)$/);
  if (!match) return null;
  const ups = match[1].split('/').filter(Boolean).length;
  if (ups < 2) return null;
  const absolute = path.resolve(path.dirname(filePath), specifier);
  const relativeToSrc = path.relative(srcRoot, absolute);
  if (relativeToSrc.startsWith('..') || path.isAbsolute(relativeToSrc)) return null;
  const aliased = `@/${relativeToSrc.split(path.sep).join('/')}`;
  return normalizeUiBarrelImport(filePath, aliased, srcRoot);
}

function normalizeUiBarrelImport(filePath, specifier, srcRoot) {
  const uiPrefix = '@/components/ui/';
  if (!specifier.startsWith(uiPrefix)) return specifier;
  const relativeToSrc = path.relative(srcRoot, filePath).split(path.sep).join('/');
  if (relativeToSrc.startsWith('components/ui/')) return specifier;
  const rest = specifier.slice(uiPrefix.length);
  if (rest === 'index.js' || rest === 'index.ts' || rest === 'index')
    return '@/components/ui/index.js';
  return '@/components/ui/index.js';
}

export function rewriteSource(filePath, source, srcRoot) {
  if (shouldSkipFile(filePath)) return { source, changed: false };
  let changed = false;
  const next = source.replace(
    /(\bfrom\s+['"])([^'"]+)(['"])/g,
    (full, prefix, specifier, suffix) => {
      const replacement = resolveAliasImport(filePath, specifier, srcRoot);
      if (!replacement || replacement === specifier) return full;
      changed = true;
      return `${prefix}${replacement}${suffix}`;
    },
  );
  return { source: next, changed };
}

function collectFiles(dir) {
  const entries = readdirSync(dir);
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) files.push(...collectFiles(full));
    else if (full.endsWith('.ts') || full.endsWith('.tsx')) files.push(full);
  }
  return files;
}

export function runCodemod(rootDir) {
  const srcRoot = path.join(rootDir, 'apps/web/src');
  const files = collectFiles(srcRoot);
  const changedFiles = [];
  for (const file of files) {
    const source = readFileSync(file, 'utf8');
    const result = rewriteSource(file, source, srcRoot);
    if (!result.changed) continue;
    writeFileSync(file, result.source);
    changedFiles.push(path.relative(rootDir, file));
  }
  return changedFiles;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const rootDir = process.argv[2] ? path.resolve(process.argv[2]) : process.cwd();
  const changed = runCodemod(rootDir);
  process.stdout.write(`codemod changed ${changed.length} files\n`);
  for (const file of changed) process.stdout.write(`${file}\n`);
}
