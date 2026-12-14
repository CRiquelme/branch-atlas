import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildApp } from './app.js';
import { readConfig } from './config.js';
import { openDatabase } from './db/database.js';

function loadLocalEnv() {
  for (const name of ['.env.local', '../../.env.local']) {
    const file = resolve(process.cwd(), name);
    if (!existsSync(file)) continue;
    for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      const key = match?.[1];
      const rawValue = match?.[2];
      if (!key || rawValue === undefined || process.env[key] !== undefined) continue;
      const value = rawValue.replace(/^['"]|['"]$/g, '');
      process.env[key] = value;
    }
  }
}

async function main() {
  loadLocalEnv();
  const config = readConfig(process.env);
  const database = await openDatabase({ filePath: config.databasePath });
  const app = buildApp({
    db: database.db,
    logger: true,
    ...(config.roadmapColaPath
      ? {
          roadmap: {
            colaTsvPath: config.roadmapColaPath,
            ...(config.roadmapReportsDir ? { reportesDir: config.roadmapReportsDir } : {}),
            repoDir: process.cwd(),
          },
        }
      : {}),
  });

  app.addHook('onClose', async () => database.close());

  try {
    await app.listen({ host: config.host, port: config.port });
  } catch (error) {
    app.log.error({ err: error }, 'Could not start BranchAtlas API');
    await app.close();
    process.exitCode = 1;
  }

  const shutdown = async () => {
    await app.close();
  };

  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

main().catch((error: unknown) => {
  process.stderr.write(
    'BranchAtlas API startup failed: ' +
      (error instanceof Error ? error.message : 'unknown error') +
      '\n',
  );
  process.exitCode = 1;
});
