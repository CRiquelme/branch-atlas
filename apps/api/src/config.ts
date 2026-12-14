import { resolve } from 'node:path';
import { z } from 'zod';

const EnvironmentSchema = z.object({
  host: z.string().min(1).default('127.0.0.1'),
  port: z.coerce.number().int().min(1).max(65535).default(3201),
  databasePath: z.string().min(1).default('./data/branchatlas.sqlite'),
  roadmapColaPath: z.string().min(1).optional(),
  roadmapReportsDir: z.string().min(1).optional(),
});

export function readConfig(environment: NodeJS.ProcessEnv) {
  const parsed = EnvironmentSchema.parse({
    host: environment.HOST,
    port: environment.API_PORT ?? environment.PORT,
    databasePath: environment.BRANCHATLAS_DB_PATH,
    roadmapColaPath: environment.ROADMAP_COLA_PATH,
    roadmapReportsDir: environment.ROADMAP_REPORTS_DIR,
  });

  return {
    ...parsed,
    databasePath: resolve(parsed.databasePath),
    roadmapColaPath: parsed.roadmapColaPath ? resolve(parsed.roadmapColaPath) : undefined,
    roadmapReportsDir: parsed.roadmapReportsDir ? resolve(parsed.roadmapReportsDir) : undefined,
  };
}
