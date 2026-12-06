import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
const blocked = ['31' + '01', '51' + '73'];
const roots = ['apps', '.github/workflows'],
  extensions = new Set(['.ts', '.tsx', '.js', '.mjs', '.yml', '.yaml', '.json']),
  findings = [];
async function walk(path) {
  let entries;
  try {
    entries = await readdir(path, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const file = join(path, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== 'node_modules' && entry.name !== 'dist') await walk(file);
      continue;
    }
    if (!extensions.has(file.slice(file.lastIndexOf('.')))) continue;
    const source = await readFile(file, 'utf8');
    for (const port of blocked) {
      const patterns = [
        new RegExp('\\b(?:port|PORT)\\s*[:=]\\s*' + port + '\\b'),
        new RegExp('127\\.0\\.0\\.1:' + port + '\\b'),
        new RegExp('--port\\s+' + port + '\\b'),
        new RegExp('default\\(\\s*' + port + '\\s*\\)'),
      ];
      if (patterns.some((pattern) => pattern.test(source)))
        findings.push(file + ' contains a fixed reserved development port');
    }
  }
}
for (const root of roots) await walk(root);
if (findings.length) {
  process.stderr.write(findings.join('\n') + '\n');
  process.exitCode = 1;
} else process.stdout.write('Development port guard passed.\n');
