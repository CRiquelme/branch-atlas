import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import type { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import * as schema from "./schema.js";

function createDrizzle(client: InstanceType<typeof Database>) {
  return drizzle({ client, schema });
}

export type BranchAtlasDb = BetterSQLite3Database<typeof schema>;

export type OpenDatabaseOptions = {
  filePath: string;
  migrationsFolder?: string;
};

export type OpenDatabase = {
  db: BranchAtlasDb;
  close: () => void;
};

export async function openDatabase({
  filePath,
  migrationsFolder = fileURLToPath(new URL("../../drizzle", import.meta.url)),
}: OpenDatabaseOptions): Promise<OpenDatabase> {
  const resolvedPath = filePath === ":memory:" ? filePath : resolve(filePath);

  if (resolvedPath !== ":memory:") {
    await mkdir(dirname(resolvedPath), { recursive: true });
  }

  const client = new Database(resolvedPath);
  client.exec("PRAGMA foreign_keys = ON");

  const db = createDrizzle(client);
  await migrate(db, { migrationsFolder });

  return {
    db,
    close: () => client.close(),
  };
}
