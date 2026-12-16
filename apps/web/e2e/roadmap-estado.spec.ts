import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';

const colaPath = process.env.ROADMAP_COLA_PATH;
const original = colaPath ? readFileSync(colaPath, 'utf8') : '';

function findColaFiles() {
  const files = new Set<string>();
  if (colaPath) files.add(colaPath);
  for (const name of readdirSync(tmpdir())) {
    if (!name.startsWith('branchatlas-playwright-roadmap-')) continue;
    const file = join(tmpdir(), name, 'cola.tsv');
    try {
      statSync(file);
      files.add(file);
    } catch {
      // ignore
    }
  }
  return [...files];
}

function writeCola(content: string) {
  for (const file of findColaFiles()) writeFileSync(file, content);
}

test('shows roadmap estado from fixture and updates via SSE', async ({ page }) => {
  test.skip(!colaPath, 'ROADMAP_COLA_PATH not configured');

  try {
    await page.goto('/');

    await expect(page.getByRole('heading', { name: 'Tablero de cola' })).toBeVisible();
    await expect(page.getByText('1 activa')).toBeVisible();
    await expect(page.getByText('1 pendiente')).toBeVisible();
    await expect(page.getByText('0 hechas')).toBeVisible();
    await expect(page.getByText('0 bloqueadas')).toBeVisible();
    await expect(page.getByText('Tarea sin título').first()).toBeVisible();
    await expect(page.getByText('Activa', { exact: true }).first()).toBeVisible();
    await expect(page.getByText('057', { exact: true })).toHaveCount(0);
    await expect(page.getByText('tarea/057-ba-readonly-state-api', { exact: true })).toHaveCount(0);

    const updated = [
      'id\trama\tdeps\tprompt\testado\tperfil\texclusive\tprovider\tbranchId\ttitle\tdescription\tnivel\tio_class\tpr\tprioridad',
      '057\ttarea/057-ba-readonly-state-api\t\t057-ba-tablero-estado-readonly.md\thecha\timpl\t\tauto\t\tTarea hecha\t\tnormal\theavy\t\talta',
      '058\ttarea/058-siguiente\t057\t058.md\tactivo\timpl\t\tauto\t\tTarea siguiente\t\tnormal\theavy\t\talta',
      '',
    ].join('\n');

    writeCola(updated);
    await expect
      .poll(async () => {
        const res = await page.request.get('/api/estado');
        const json = (await res.json()) as {
          activas: Array<{ id: string }>;
          hechas: number;
          integridad: { ok: boolean };
        };
        return `${json.activas.map((i) => i.id).join(',')}:${json.hechas}:${json.integridad.ok}`;
      })
      .toBe('058:1:true');

    await page.reload();
    await expect(page.getByText('Tarea siguiente')).toBeVisible();
    await expect(page.getByText('1 hecha')).toBeVisible();
    await expect(page.getByText('058', { exact: true })).toHaveCount(0);
  } finally {
    writeCola(original);
  }
});
