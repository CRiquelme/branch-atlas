import { execFile } from 'node:child_process';
import { readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { promisify } from 'node:util';
import { RoadmapEstadoSchema, type RoadmapEstado } from '@branchatlas/shared';

const execFileAsync = promisify(execFile);

export type RoadmapSourceConfig = {
  colaTsvPath: string;
  reportesDir?: string;
  repoDir: string;
};

type ColaRow = {
  id: string;
  rama: string;
  deps: string[];
  prompt: string;
  estado: string;
  perfil: string;
  provider: string;
  title: string;
  prioridad: string;
  pr: string;
  raw: Record<string, string>;
};

type ReportIndex = Map<string, { hilo: string | null }>;

export class RoadmapSourceError extends Error {
  readonly code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

export async function readRoadmapEstado(config: RoadmapSourceConfig): Promise<RoadmapEstado> {
  const rows = await readColaTsv(config.colaTsvPath);
  const [reports, merges, gitRefs, prInfo] = await Promise.all([
    readReportes(config.reportesDir),
    readRecentMerges(config.repoDir),
    readGitRefs(config.repoDir),
    readPullRequests(rows),
  ]);
  const integrityErrors = validateRows(rows, gitRefs);
  const byId = new Map(rows.map((row) => [row.id, row]));
  const doneIds = new Set(rows.filter((r) => r.estado === 'hecha').map((r) => r.id));

  const activas = rows
    .filter((r) => r.estado === 'activo' || r.estado === 'activa')
    .map((row) => ({
      id: row.id,
      rama: row.rama,
      ...(row.title ? { titulo: row.title } : {}),
      ...(row.prompt ? { prompt: row.prompt } : {}),
      ...(row.perfil ? { perfil: row.perfil } : {}),
      ...(row.provider ? { provider: row.provider } : {}),
      ...(row.prioridad ? { prioridad: row.prioridad } : {}),
      hilo: reports.get(row.id)?.hilo ?? null,
    }));

  const bloqueadas = rows
    .filter((r) => r.estado === 'bloqueada')
    .map((row) => ({
      id: row.id,
      rama: row.rama,
      ...(row.title ? { titulo: row.title } : {}),
      ...(row.prompt ? { prompt: row.prompt } : {}),
      ...(row.perfil ? { perfil: row.perfil } : {}),
      ...(row.provider ? { provider: row.provider } : {}),
      ...(row.prioridad ? { prioridad: row.prioridad } : {}),
      causa: blockedCause(row, byId, doneIds),
    }));

  const esperandoMerge = rows
    .filter((r) => r.estado === 'esperando_merge')
    .map((row) => ({
      id: row.id,
      rama: row.rama,
      ...(row.title ? { titulo: row.title } : {}),
      ...(row.prompt ? { prompt: row.prompt } : {}),
      ...(row.perfil ? { perfil: row.perfil } : {}),
      ...(row.provider ? { provider: row.provider } : {}),
      ...(row.prioridad ? { prioridad: row.prioridad } : {}),
      causa: waitingCause(row, prInfo.get(row.pr)),
      ...(row.pr ? { pr: row.pr } : {}),
    }));

  const pendientes = rows
    .filter((r) => r.estado === 'pendiente')
    .map((row) => ({
      id: row.id,
      rama: row.rama,
      ...(row.title ? { titulo: row.title } : {}),
      ...(row.prompt ? { prompt: row.prompt } : {}),
      ...(row.perfil ? { perfil: row.perfil } : {}),
      ...(row.provider ? { provider: row.provider } : {}),
      ...(row.prioridad ? { prioridad: row.prioridad } : {}),
      deps: row.deps,
    }))
    .sort(comparePendientes);

  const siguienteRow = pendientes.find((row) => row.deps.every((dep) => doneIds.has(dep))) ?? null;
  const siguiente = siguienteRow
    ? {
        ...siguienteRow,
        blockedBy: siguienteRow.deps.filter((dep) => !doneIds.has(dep)),
      }
    : null;
  const hechas = rows.filter((r) => r.estado === 'hecha').length;

  return RoadmapEstadoSchema.parse({
    activas,
    siguiente,
    bloqueadas,
    esperandoMerge,
    pendientes,
    hechas,
    merges,
    integridad: { ok: integrityErrors.length === 0, errors: integrityErrors },
  });
}

function comparePendientes(
  a: { id: string; prioridad?: string; deps: string[] },
  b: { id: string; prioridad?: string; deps: string[] },
) {
  const pa = prioridadRank(a.prioridad);
  const pb = prioridadRank(b.prioridad);
  if (pa !== pb) return pa - pb;
  if (a.deps.length !== b.deps.length) return a.deps.length - b.deps.length;
  return a.id.localeCompare(b.id);
}

function prioridadRank(value: string | undefined): number {
  if (value === 'alta') return 0;
  if (value === 'media') return 1;
  if (value === 'baja') return 2;
  return 3;
}

function blockedCause(row: ColaRow, byId: Map<string, ColaRow>, doneIds: Set<string>): string {
  const missing = row.deps.filter((dep) => !byId.has(dep));
  if (missing.length > 0) return `Dependencias inexistentes: ${missing.join(', ')}`;
  const pending = row.deps.filter((dep) => !doneIds.has(dep));
  if (pending.length > 0) return `Depende de: ${pending.join(', ')}`;
  return 'Bloqueada sin causa declarada en la cola.';
}

function waitingCause(row: ColaRow, prState?: string): string {
  if (row.pr && prState) return `Esperando merge del PR ${row.pr} (${prState}).`;
  if (row.pr) return `Esperando merge del PR ${row.pr}.`;
  return 'Esperando merge.';
}

function validateRows(
  rows: ColaRow[],
  _gitRefs?: { branches: string[]; worktrees: string[] },
): string[] {
  void _gitRefs;
  const errors: string[] = [];
  const seen = new Set<string>();
  const knownIds = new Set(rows.map((r) => r.id));
  for (const row of rows) {
    if (!row.id) {
      errors.push('Hay una fila sin id.');
      continue;
    }
    if (seen.has(row.id)) errors.push(`ID duplicado: ${row.id}`);
    seen.add(row.id);
    if (!row.rama) errors.push(`Fila ${row.id}: falta rama.`);
    if (!row.estado) errors.push(`Fila ${row.id}: falta estado.`);
    for (const dep of row.deps) {
      if (!knownIds.has(dep)) errors.push(`Fila ${row.id}: dependencia inexistente ${dep}.`);
    }
    if (row.deps.includes(row.id)) errors.push(`Fila ${row.id}: depende de sí misma.`);
  }
  return errors;
}

export async function readColaTsv(filePath: string): Promise<ColaRow[]> {
  let content: string;
  try {
    content = await readFile(filePath, 'utf8');
  } catch (error) {
    const detail = error instanceof Error ? error.message : 'error desconocido';
    throw new RoadmapSourceError(
      'COLA_SOURCE_UNREADABLE',
      `No se pudo leer la fuente de cola. ${detail}`,
    );
  }
  return parseColaTsv(content, 'cola.tsv');
}

export function parseColaTsv(content: string, sourceName = 'cola.tsv'): ColaRow[] {
  const lines = content
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .filter((line) => line.length > 0);
  const headerLine = lines[0];
  if (!headerLine) {
    throw new RoadmapSourceError('COLA_SOURCE_EMPTY', `La fuente ${sourceName} está vacía.`);
  }
  const header = headerLine.split('\t').map((cell) => cell.trim());
  const required = ['id', 'rama', 'deps', 'prompt', 'estado'];
  for (const col of required) {
    if (!header.includes(col)) {
      throw new RoadmapSourceError(
        'COLA_SOURCE_INVALID',
        `La fuente ${sourceName} no tiene la columna requerida: ${col}.`,
      );
    }
  }
  const rows: ColaRow[] = [];
  for (let i = 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line || line.trim().length === 0) continue;
    const cells = line.split('\t');
    const raw: Record<string, string> = {};
    for (let c = 0; c < header.length; c += 1) {
      const key = header[c];
      if (!key) continue;
      raw[key] = (cells[c] ?? '').trim();
    }
    const id = raw.id ?? '';
    const estado = raw.estado ?? '';
    rows.push({
      id,
      rama: raw.rama ?? '',
      deps: parseDeps(raw.deps ?? ''),
      prompt: raw.prompt ?? '',
      estado,
      perfil: raw.perfil ?? '',
      provider: raw.provider ?? '',
      title: raw.title ?? '',
      prioridad: raw.prioridad ?? '',
      pr: raw.pr ?? '',
      raw,
    });
  }
  return rows;
}

function parseDeps(value: string): string[] {
  const trimmed = value.trim();
  if (!trimmed) return [];
  return trimmed
    .split(',')
    .map((dep) => dep.trim())
    .filter((dep) => dep.length > 0);
}

async function readReportes(reportesDir: string | undefined): Promise<ReportIndex> {
  const index: ReportIndex = new Map();
  if (!reportesDir) return index;
  let entries: string[];
  try {
    entries = await readdir(reportesDir);
  } catch {
    return index;
  }
  for (const entry of entries) {
    if (!entry.endsWith('.json')) continue;
    try {
      const raw = JSON.parse(await readFile(resolve(reportesDir, entry), 'utf8')) as unknown;
      if (!raw || typeof raw !== 'object') continue;
      const record = raw as Record<string, unknown>;
      const id = typeof record.id === 'string' ? record.id : entry.replace(/\.json$/, '');
      const hiloRaw = record.hilo ?? record.thread ?? record.threadId ?? record.thread_id;
      const hilo = typeof hiloRaw === 'string' && hiloRaw.trim() ? hiloRaw.trim() : null;
      if (id) index.set(id, { hilo });
    } catch {
      // Ignore malformed report files; source-of-truth remains cola.tsv.
    }
  }
  return index;
}

async function readGitRefs(repoDir: string): Promise<{ branches: string[]; worktrees: string[] }> {
  const [branches, worktrees] = await Promise.all([
    gitLines(repoDir, ['branch', '--list', '--format=%(refname:short)']),
    gitLines(repoDir, ['worktree', 'list', '--porcelain']),
  ]);
  return { branches, worktrees };
}

async function gitLines(repoDir: string, args: string[]): Promise<string[]> {
  try {
    const { stdout } = await execFileAsync('git', args, { cwd: repoDir, timeout: 5000 });
    return stdout
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
  } catch {
    return [];
  }
}

async function readPullRequests(rows: ColaRow[]): Promise<Map<string, string>> {
  const prs = [...new Set(rows.map((row) => row.pr).filter((pr) => /^\d+$/.test(pr)))];
  const entries = await Promise.all(
    prs.map(async (pr) => {
      try {
        const { stdout } = await execFileAsync(
          'gh',
          ['pr', 'view', pr, '--json', 'state', '--jq', '.state'],
          { timeout: 5000 },
        );
        const state = stdout.trim();
        return state ? ([pr, state] as const) : null;
      } catch {
        return null;
      }
    }),
  );
  const map = new Map<string, string>();
  for (const entry of entries) {
    if (entry) map.set(entry[0], entry[1]);
  }
  return map;
}

async function readRecentMerges(repoDir: string): Promise<RoadmapEstado['merges']> {
  try {
    const { stdout } = await execFileAsync(
      'git',
      ['log', '--merges', '-n', '10', '--pretty=format:%H%x09%s%x09%cI'],
      { cwd: repoDir, timeout: 5000 },
    );
    const merges = parseMergeLines(stdout);
    if (merges.length > 0) return merges;
  } catch {
    // fall through
  }
  try {
    const { stdout } = await execFileAsync(
      'git',
      ['log', '-n', '10', '--pretty=format:%H%x09%s%x09%cI'],
      { cwd: repoDir, timeout: 5000 },
    );
    return parseMergeLines(stdout);
  } catch {
    return [];
  }
}

function parseMergeLines(stdout: string): RoadmapEstado['merges'] {
  return stdout
    .split('\n')
    .filter((line) => line.trim().length > 0)
    .map((line) => {
      const [sha = '', subject = '', committedAt = ''] = line.split('\t');
      return {
        sha: sha.trim(),
        subject: subject.trim(),
        ...(committedAt.trim() ? { committedAt: committedAt.trim() } : {}),
      };
    })
    .filter((merge) => merge.sha.length > 0);
}
