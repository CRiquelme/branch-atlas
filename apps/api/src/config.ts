import { resolve } from 'node:path';
import { z } from 'zod';

const EnvironmentSchema = z.object({
  host: z.string().min(1).default('127.0.0.1'),
  port: z.coerce.number().int().min(1).max(65535).default(3201),
  databasePath: z.string().min(1).default('./data/branchatlas.sqlite'),
});

export function readConfig(environment: NodeJS.ProcessEnv) {
  const parsed = EnvironmentSchema.parse({
    host: environment.HOST,
    port: environment.API_PORT ?? environment.PORT,
    databasePath: environment.BRANCHATLAS_DB_PATH,
  });

  return {
    ...parsed,
    databasePath: resolve(parsed.databasePath),
  };
}
