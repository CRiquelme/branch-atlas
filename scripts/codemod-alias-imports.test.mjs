import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { rewriteSource, runCodemod, shouldSkipFile } from './codemod-alias-imports.mjs';

const root = '/tmp/repo';
const srcRoot = path.join(root, 'apps/web/src');

test('rewrites deep relative imports to @/ aliases', () => {
  const file = path.join(srcRoot, 'features/tree/TaskRow.tsx');
  const source = "import { Label } from '../../components/ui/label.js';\n";
  const result = rewriteSource(file, source, srcRoot);
  assert.equal(result.changed, true);
  assert.match(result.source, /@\/components\/ui\/index\.js/);
});

test('keeps one-level relative imports', () => {
  const file = path.join(srcRoot, 'features/tree/TaskRow.tsx');
  const source = "import { x } from '../sibling.js';\n";
  const result = rewriteSource(file, source, srcRoot);
  assert.equal(result.changed, false);
  assert.equal(result.source, source);
});

test('does not rewrite imports that resolve outside src', () => {
  const file = path.join(srcRoot, 'theme/index.ts');
  const source = "export { theme } from '../../../../docs/diseno/tema.js';\n";
  const result = rewriteSource(file, source, srcRoot);
  assert.equal(result.changed, false);
  assert.equal(result.source, source);
});

test('skips B2-owned UI component files', () => {
  assert.equal(shouldSkipFile(path.join(srcRoot, 'components/ui/button.tsx')), true);
  assert.equal(shouldSkipFile(path.join(srcRoot, 'components/ui/dialog.tsx')), true);
  assert.equal(shouldSkipFile(path.join(srcRoot, 'components/ui/input.tsx')), true);
  assert.equal(shouldSkipFile(path.join(srcRoot, 'components/ui/card.tsx')), true);
  assert.equal(shouldSkipFile(path.join(srcRoot, 'components/ui/label.tsx')), false);
});

test('runCodemod rewrites files and skips excluded ones', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'codemod-alias-'));
  const webSrc = path.join(temp, 'apps/web/src');
  fs.mkdirSync(path.join(webSrc, 'components/ui'), { recursive: true });
  fs.mkdirSync(path.join(webSrc, 'features/tree'), { recursive: true });
  const target = path.join(webSrc, 'features/tree/TaskRow.tsx');
  const excluded = path.join(webSrc, 'components/ui/button.tsx');
  fs.writeFileSync(target, "import { Label } from '../../components/ui/label.js';\n");
  fs.writeFileSync(excluded, "import type { X } from '../../types/index.js';\n");

  const changed = runCodemod(temp);

  assert.deepEqual(changed, ['apps/web/src/features/tree/TaskRow.tsx']);
  assert.match(fs.readFileSync(target, 'utf8'), /@\/components\/ui\/index\.js/);
  assert.match(fs.readFileSync(excluded, 'utf8'), /\.\.\/\.\.\/types\/index\.js/);
});
