import { mkdtemp, writeFile, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { buildApp } from '../app.js';
import { openDatabase } from '../db/database.js';
import { parseColaTsv, readRoadmapEstado } from './estado.js';

const fixturesDir = resolve(import.meta.dirname, 'fixtures');

async function makeTempDb() {
  const dir = await mkdtemp(join(tmpdir(), 'branchatlas-estado-'));
  const db = await openDatabase({ filePath: join(dir, 'test.sqlite') });
  return {
    dir,
    db,
    async close() {
      await db.close();
      await rm(dir, { recursive: true, force: true });
    },
  };
}

const cleanups: Array<() => Promise<void>> = [];
afterEach(async () => {
  while (cleanups.length > 0) {
    await cleanups.pop()?.();
  }
});

describe('parseColaTsv', () => {
  it('reports a broken row without crashing', async () => {
    const estado = await readRoadmapEstado({
      colaTsvPath: resolve(fixturesDir, 'cola.fixture.tsv'),
      repoDir: process.cwd(),
    });

    expect(estado.activas.map((item) => item.id)).toEqual(['011']);
    expect(estado.bloqueadas[0]?.id).toBe('013');
    expect(estado.bloqueadas[0]?.causa).toContain('999');
    expect(estado.esperandoMerge[0]?.id).toBe('014');
    expect(estado.pendientes.map((item) => item.id)).toEqual(['012']);
    expect(estado.siguiente).toBeNull();
    expect(estado.integridad.ok).toBe(false);
    expect(estado.integridad.errors.some((error) => error.includes('015'))).toBe(true);
  });

  it('rejects a source without required columns', () => {
    expect(() => parseColaTsv('id\trama\n1\tx\n')).toThrow(/columna requerida/);
  });
});

describe('GET /api/estado', () => {
  it('returns a clear error when the source is not configured', { timeout: 20000 }, async () => {
    const temp = await makeTempDb();
    cleanups.push(() => temp.close());
    const app = buildApp({ db: temp.db.db });
    cleanups.push(() => app.close());

    const response = await app.inject({ method: 'GET', url: '/api/estado' });

    expect(response.statusCode).toBe(503);
    expect(response.json()).toMatchObject({
      error: { code: 'ROADMAP_SOURCE_NOT_CONFIGURED' },
    });
  });

  it('returns estado from a configured fixture source', { timeout: 20000 }, async () => {
    const temp = await makeTempDb();
    cleanups.push(() => temp.close());
    const app = buildApp({
      db: temp.db.db,
      roadmap: {
        colaTsvPath: resolve(fixturesDir, 'cola.fixture.tsv'),
        repoDir: process.cwd(),
      },
    });
    cleanups.push(() => app.close());

    const response = await app.inject({ method: 'GET', url: '/api/estado' });

    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(body.activas).toHaveLength(1);
    expect(body.integridad.ok).toBe(false);
    expect(body.integridad.errors.length).toBeGreaterThan(0);
  });

  it('returns 304 when cola.tsv mtime did not change', { timeout: 20000 }, async () => {
    const temp = await makeTempDb();
    cleanups.push(() => temp.close());
    const app = buildApp({
      db: temp.db.db,
      roadmap: {
        colaTsvPath: resolve(fixturesDir, 'cola.fixture.tsv'),
        repoDir: process.cwd(),
      },
    });
    cleanups.push(() => app.close());

    const first = await app.inject({ method: 'GET', url: '/api/estado' });
    expect(first.statusCode).toBe(200);
    const etag = first.headers.etag;
    expect(typeof etag).toBe('string');
    expect(etag).toMatch(/^"cola-/);

    const second = await app.inject({
      method: 'GET',
      url: '/api/estado',
      headers: { 'if-none-match': String(etag) },
    });
    expect(second.statusCode).toBe(304);
    expect(second.body).toBe('');
    expect(second.headers.etag).toBe(etag);

    const changed = await app.inject({
      method: 'GET',
      url: '/api/estado',
      headers: { 'if-none-match': '"cola-0-0"' },
    });
    expect(changed.statusCode).toBe(200);
  });

  it('streams SSE updates when the cola changes', { timeout: 20000 }, async () => {
    const temp = await makeTempDb();
    cleanups.push(() => temp.close());
    const dir = await mkdtemp(join(tmpdir(), 'cola-sse-'));
    cleanups.push(async () => {
      await rm(dir, { recursive: true, force: true });
    });
    const colaPath = join(dir, 'cola.tsv');
    const reportesDir = join(dir, 'reportes');
    await mkdir(reportesDir, { recursive: true });
    const { readFile } = await import('node:fs/promises');
    const original = await readFile(resolve(fixturesDir, 'cola.ok.tsv'), 'utf8');
    await writeFile(colaPath, original);

    const app = buildApp({
      db: temp.db.db,
      roadmap: { colaTsvPath: colaPath, reportesDir, repoDir: process.cwd() },
    });
    cleanups.push(() => app.close());
    await app.listen({ host: '127.0.0.1', port: 0 });
    const address = app.server.address();
    const port = typeof address === 'object' && address ? address.port : 0;

    const response = await fetch(`http://127.0.0.1:${port}/api/estado/events`);
    expect(response.ok).toBe(true);
    const reader = response.body?.getReader();
    expect(reader).toBeTruthy();
    const decoder = new TextDecoder();
    let buffer = '';
    const readEvent = async () => {
      while (!buffer.includes('\n\n')) {
        const chunk = await reader!.read();
        if (chunk.done) break;
        buffer += decoder.decode(chunk.value, { stream: true });
      }
      const idx = buffer.indexOf('\n\n');
      const raw = idx >= 0 ? buffer.slice(0, idx) : buffer;
      buffer = idx >= 0 ? buffer.slice(idx + 2) : '';
      return raw;
    };
    const readPayload = async () => {
      const raw = await readEvent();
      const dataLine = raw.split('\n').find((line) => line.startsWith('data: '));
      return JSON.parse((dataLine ?? '').slice('data: '.length)) as { activas: unknown[] };
    };

    const first = await readPayload();
    expect(first.activas).toHaveLength(1);

    await writeFile(
      colaPath,
      original.replace(
        '002\ttarea/002-activa\t001\t002.md\tactivo',
        '002\ttarea/002-activa\t001\t002.md\thecha',
      ),
    );

    let updated = first;
    for (let i = 0; i < 5; i += 1) {
      updated = await readPayload();
      if (updated.activas.length === 0) break;
    }
    expect(updated.activas).toHaveLength(0);

    await reader!.cancel();
  });
});
