import { readFileSync } from 'node:fs';
import Database from 'better-sqlite3';
import { afterEach, describe, expect, it } from 'vitest';

describe('branch kind migration', () => {
  let database: InstanceType<typeof Database> | undefined;

  afterEach(() => {
    database?.close();
    database = undefined;
  });

  it('backfills existing root and child branches from their hierarchy', () => {
    database = new Database(':memory:');
    database.pragma('foreign_keys = ON');
    database.exec(`
      CREATE TABLE projects (id text PRIMARY KEY NOT NULL);
      CREATE TABLE branches (
        id text PRIMARY KEY NOT NULL,
        project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        parent_id text REFERENCES branches(id) ON DELETE CASCADE,
        name text NOT NULL,
        description text DEFAULT '' NOT NULL,
        created_at integer NOT NULL,
        CONSTRAINT branches_parent_not_self CHECK(parent_id IS NULL OR parent_id <> id)
      );
      CREATE INDEX branches_project_id_idx ON branches(project_id);
      CREATE INDEX branches_parent_id_idx ON branches(parent_id);
      INSERT INTO projects(id) VALUES ('project');
      INSERT INTO branches(id, project_id, parent_id, name, created_at)
        VALUES ('root', 'project', NULL, 'Root', 1);
      INSERT INTO branches(id, project_id, parent_id, name, created_at)
        VALUES ('child', 'project', 'root', 'Child', 2);
    `);

    const migration = readFileSync(
      new URL('../../drizzle/0005_steady_jazinda.sql', import.meta.url),
      'utf8',
    );
    for (const statement of migration.split('--> statement-breakpoint')) {
      if (statement.trim()) database.exec(statement);
    }

    const rows = database
      .prepare('SELECT id, branch_kind AS branchKind FROM branches ORDER BY id')
      .all();
    expect(rows).toEqual([
      { id: 'child', branchKind: 'secondary' },
      { id: 'root', branchKind: 'main' },
    ]);
    expect(database.pragma('foreign_key_check')).toEqual([]);
  });
});
