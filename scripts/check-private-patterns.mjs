import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const rules = [
  {
    id: 'uuid-value',
    regex: /\b[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\b/i,
  },
  {
    id: 'tailscale-hostname',
    regex: /\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.ts\.net\b/i,
  },
  { id: 'carrier-grade-ipv4', ipRange: [100, 64, 10] },
  { id: 'private-ipv4-10', ipRange: [10, 0, 8] },
  { id: 'private-ipv4-172', ipRange: [172, 16, 12] },
  { id: 'private-ipv4-192', ipRange: [192, 168, 16] },
  { id: 'token-assignment', regex: /\btoken\s*=/i },
  { id: 't3-identifier', regex: /\bmcp:[^\s,;]+/i },
  { id: 'home-user-path', regex: /\/home\/[^/\s]+/ },
  { id: 'windows-user-path', regex: /C:\\Users\\[^\\\s]+/i },
  { id: 'workstation-hostname', regex: /\b[D]ESKTOP-[A-Z0-9-]+\b/ },
];

function isInRange(address, [networkFirst, networkSecond, prefixLength]) {
  const parts = address.split('.').map(Number);
  if (parts.length !== 4 || parts.some((part) => part < 0 || part > 255)) {
    return false;
  }
  const network = (networkFirst << 24) | (networkSecond << 16);
  const value = (parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3];
  const mask = (0xffffffff << (32 - prefixLength)) >>> 0;
  return ((value >>> 0) & mask) === ((network >>> 0) & mask);
}

function findMatches(value) {
  const matches = [];
  for (const rule of rules) {
    if (rule.ipRange) {
      const ipPattern = /(?<![\w.])(?:\d{1,3}\.){3}\d{1,3}(?![\w.])/g;
      for (const match of value.matchAll(ipPattern)) {
        if (isInRange(match[0], rule.ipRange)) matches.push(rule.id);
      }
    } else if (rule.regex.test(value)) {
      matches.push(rule.id);
    }
  }
  return matches;
}

export function detectPrivatePatterns(value) {
  return [...new Set(findMatches(value))];
}

export function findTrackedTaskDocs(cwd = process.cwd()) {
  const tracked = execFileSync('git', ['ls-files', '-z', '--', 'docs/tareas'], {
    cwd,
    encoding: 'utf8',
  })
    .split('\0')
    .filter(Boolean);
  const staged = execFileSync(
    'git',
    ['diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z', '--', 'docs/tareas'],
    { cwd, encoding: 'utf8' },
  )
    .split('\0')
    .filter(Boolean);
  return [...new Set([...tracked, ...staged])].sort();
}

function scanCurrentTree() {
  const taskDocViolations = findTrackedTaskDocs();
  const paths = execFileSync(
    'git',
    ['ls-files', '--cached', '--others', '--exclude-standard', '-z'],
    { encoding: 'utf8' },
  )
    .split('\0')
    .filter(Boolean);
  const violations = [];
  for (const path of taskDocViolations) {
    violations.push({ path, id: 'tracked-task-doc' });
  }

  for (const path of paths) {
    let contents;
    try {
      contents = readFileSync(path);
    } catch {
      continue;
    }
    if (contents.includes(0)) continue;
    for (const id of detectPrivatePatterns(`${path}\n${contents.toString('utf8')}`)) {
      violations.push({ path, id });
    }
  }

  if (violations.length) {
    for (const { path, id } of violations) {
      console.error(`${path}: rejected by ${id}`);
    }
    process.exitCode = 1;
  } else {
    process.stdout.write(`Private pattern check passed (${paths.length} files).\n`);
  }
}

function main() {
  if (process.argv[2] === '--stdin') {
    const matches = detectPrivatePatterns(readFileSync(0, 'utf8'));
    if (matches.length) {
      for (const id of matches) console.error(`Input rejected by ${id}`);
      process.exitCode = 1;
    } else {
      process.stdout.write('Input passed private pattern checks.\n');
    }
    return;
  }
  if (process.argv.length > 2) {
    console.error('Usage: check-private-patterns.mjs [--stdin]');
    process.exitCode = 2;
    return;
  }
  scanCurrentTree();
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
