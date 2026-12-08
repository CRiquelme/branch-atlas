import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const workflowDir = path.resolve('.github/workflows');
const extensions = new Set(['.yml', '.yaml']);

async function workflowFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await workflowFiles(fullPath)));
    else if (entry.isFile() && extensions.has(path.extname(entry.name))) files.push(fullPath);
  }
  return files;
}

function parseInlineTriggers(inline) {
  const scalar = inline.match(/^(?:'([A-Za-z0-9_-]+)'|"([A-Za-z0-9_-]+)"|([A-Za-z0-9_-]+))$/);
  if (scalar) return [scalar[1] ?? scalar[2] ?? scalar[3]];
  const list = inline.match(/^\[(.*)\]$/);
  if (!list) return null;
  const inner = list[1].trim();
  if (inner === '') return [];
  const items = [];
  for (const part of inner.split(',')) {
    const trimmed = part.trim();
    const item = trimmed.match(/^(?:'([A-Za-z0-9_-]+)'|"([A-Za-z0-9_-]+)"|([A-Za-z0-9_-]+))$/);
    if (!item) return null;
    items.push(item[1] ?? item[2] ?? item[3]);
  }
  return items;
}

export function parseWorkflowTriggers(source) {
  const lines = source.split(/\r?\n/);
  const triggerLines = [];
  for (let index = 0; index < lines.length; index += 1) {
    const match = lines[index].match(/^(?:on|['"]on['"])\s*:\s*(.*?)\s*(?:#.*)?$/);
    if (match) triggerLines.push({ index, inline: match[1] });
  }
  if (triggerLines.length === 0) return [];
  if (triggerLines.length !== 1) throw new Error('multiple top-level trigger declarations');

  const { index, inline } = triggerLines[0];
  if (inline === '{}' || inline === '') {
    if (inline === '{}') return [];
  } else {
    const inlineTriggers = parseInlineTriggers(inline);
    if (inlineTriggers === null) {
      throw new Error(`unsupported trigger declaration: ${inline}`);
    }
    return inlineTriggers;
  }

  const triggers = [];
  for (let cursor = index + 1; cursor < lines.length; cursor += 1) {
    const line = lines[cursor];
    if (!line.trim() || line.trimStart().startsWith('#')) continue;
    const indent = line.match(/^ */)[0].length;
    if (indent === 0) break;
    if (indent > 2) {
      if (triggers.length === 0) {
        throw new Error(`unsupported trigger indentation on line ${cursor + 1}`);
      }
      continue;
    }
    if (indent !== 2) throw new Error(`unsupported trigger indentation on line ${cursor + 1}`);
    const event = line.match(
      /^ {2}(?:'([A-Za-z0-9_-]+)'|"([A-Za-z0-9_-]+)"|([A-Za-z0-9_-]+))\s*:.*$/,
    );
    const listItem = line.match(
      /^ {2}-\s*(?:'([A-Za-z0-9_-]+)'|"([A-Za-z0-9_-]+)"|([A-Za-z0-9_-]+))\s*$/,
    );
    if (event) triggers.push(event[1] ?? event[2] ?? event[3]);
    else if (listItem) triggers.push(listItem[1] ?? listItem[2] ?? listItem[3]);
    else throw new Error(`unsupported trigger syntax on line ${cursor + 1}`);
  }
  return triggers;
}

async function main() {
  let files;
  try {
    files = await workflowFiles(workflowDir);
  } catch (error) {
    console.error(`Unable to scan workflow directory: ${error.message}`);
    process.exitCode = 1;
    return;
  }

  let failed = false;
  for (const file of files) {
    try {
      const triggers = parseWorkflowTriggers(await readFile(file, 'utf8'));
      if (triggers.length > 0) {
        console.error(
          `${path.relative(process.cwd(), file)}: forbidden triggers: ${triggers.join(', ')}`,
        );
        failed = true;
      }
    } catch (error) {
      console.error(`${path.relative(process.cwd(), file)}: ${error.message}`);
      failed = true;
    }
  }
  if (!failed) process.stdout.write(`Workflow trigger policy passed (${files.length} file(s)).\n`);
  else process.exitCode = 1;
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
