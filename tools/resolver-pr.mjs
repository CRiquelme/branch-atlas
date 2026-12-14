import { execSync, spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { receiptsDirectory } from './ci-local-receipt-store.mjs';

const ROOT = process.cwd();
const RECEIPTS_DIR = receiptsDirectory();

function getSha() {
  return execSync('git rev-parse HEAD', { cwd: ROOT, encoding: 'utf8' }).trim();
}

function receiptPath(sha) {
  return path.join(RECEIPTS_DIR, `${sha}.json`);
}

function readReceipt(sha) {
  const p = receiptPath(sha);
  if (!existsSync(p)) return null;
  try {
    return JSON.parse(readFileSync(p, 'utf8'));
  } catch {
    return null;
  }
}

function ensureDir() {
  mkdirSync(RECEIPTS_DIR, { recursive: true, mode: 0o700 });
  chmodSync(RECEIPTS_DIR, 0o700);
}

async function triggerWebhook(payload) {
  const url = process.env.RESOLVER_PR_WEBHOOK_URL;
  if (!url) {
    console.error('[resolver-pr] RESOLVER_PR_WEBHOOK_URL no configurado; no se dispara webhook.');
    return;
  }
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    console.error(`[resolver-pr] webhook status: ${res.status}`);
  } catch (err) {
    console.error(
      '[resolver-pr] fallo al enviar webhook:',
      err instanceof Error ? err.message : String(err),
    );
  }
}

async function main() {
  const sha = getSha();
  ensureDir();
  const existing = readReceipt(sha);

  if (existing && existing.result === 'pass') {
    console.warn(
      `[resolver-pr] recibo PASS para ${sha} (intentos: ${existing.attempts ?? 1}, duracion: ${existing.durationSeconds ?? '?'}s)`,
    );
    process.exit(0);
  }

  const attemptsSoFar = existing?.attempts ?? 0;

  if (existing && attemptsSoFar >= 2 && existing.result !== 'pass') {
    console.error(`[resolver-pr] BLOQUEADO: se alcanzó el máximo de 2 reintentos para SHA ${sha}.`);
    await triggerWebhook({
      event: 'resolver-pr.blocked',
      sha,
      attempts: attemptsSoFar,
      result: existing.result,
      message: 'Máximo de reintentos alcanzado para ci:local',
    });
    process.exit(1);
  }

  const nextAttempt = attemptsSoFar + 1;
  console.warn(`[resolver-pr] ejecutando ci:local (intento ${nextAttempt}/2) para SHA ${sha}...`);

  spawnSync('pnpm', ['ci:local'], {
    cwd: ROOT,
    stdio: 'inherit',
    env: {
      ...process.env,
      CI_LOCAL_ATTEMPT: String(nextAttempt),
      CI_LOCAL_SHA: sha,
    },
  });

  const after = readReceipt(sha);
  if (after && after.result === 'pass') {
    console.warn(
      `[resolver-pr] OK para ${sha} (intento ${nextAttempt}, duracion: ${after.durationSeconds ?? '?'}s)`,
    );
    process.exit(0);
  }

  // failed
  const finalAttempts = after?.attempts ?? nextAttempt;
  if (finalAttempts >= 2) {
    console.error(`[resolver-pr] BLOQUEADO tras ${finalAttempts} intentos para SHA ${sha}.`);
    await triggerWebhook({
      event: 'resolver-pr.blocked',
      sha,
      attempts: finalAttempts,
      result: after?.result ?? 'fail',
      message: 'Máximo de reintentos alcanzado para ci:local',
    });
    process.exit(1);
  } else {
    console.error(
      `[resolver-pr] ci:local falló (intento ${finalAttempts}/2). Vuelve a ejecutar resolver-pr para reintentar.`,
    );
    process.exit(1);
  }
}

main();
