import { mkdtemp, rm } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { spawn, type ChildProcess } from 'node:child_process';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { TaskStatusSchema } from '@branchatlas/shared';
import { buildApp } from './app.js';
import { openDatabase } from './db/database.js';

const projectInput = {
  name: 'BranchAtlas test project',
  description: 'Persisted by the API',
};

function responseJson<T>(body: string): T {
  return JSON.parse(body) as T;
}

describe('BranchAtlas API', () => {
  let database: Awaited<ReturnType<typeof openDatabase>>;
  let app: ReturnType<typeof buildApp>;

  beforeEach(async () => {
    database = await openDatabase({ filePath: ':memory:' });
    app = buildApp({ db: database.db });
    await app.ready();
  }, 30000);

  afterEach(async () => {
    await app.close();
    database.close();
  });

  it('creates and lists projects with validated input', async () => {
    const backlogHealth = await app.inject({ method: 'GET', url: '/api/roadmap/health' });
    expect(backlogHealth.json()).toEqual({ status: 'ok', backlogVersion: 1 });
    const created = await app.inject({
      method: 'POST',
      url: '/api/projects',
      payload: projectInput,
    });
    expect(created.statusCode).toBe(201);
    expect(responseJson<{ name: string; description: string }>(created.body)).toMatchObject(
      projectInput,
    );

    const list = await app.inject({ method: 'GET', url: '/api/projects' });
    expect(list.statusCode).toBe(200);
    expect(responseJson<Array<{ id: string }>>(list.body)).toHaveLength(1);

    const invalid = await app.inject({
      method: 'POST',
      url: '/api/projects',
      payload: { name: '   ' },
    });
    expect(invalid.statusCode).toBe(400);
    expect(responseJson<{ error: { code: string } }>(invalid.body).error.code).toBe(
      'VALIDATION_ERROR',
    );
  });

  it('creates objectives and derives checklist status and progress without saving progress', async () => {
    const projectResponse = await app.inject({
      method: 'POST',
      url: '/api/projects',
      payload: { name: 'Objetivos' },
    });
    const project = responseJson<{ id: string }>(projectResponse.body);
    const created = await app.inject({
      method: 'POST',
      url: `/api/projects/${project.id}/objectives`,
      payload: {
        title: 'Publicar la primera versión',
        description: 'Entrega inicial',
        doneWhen: 'La versión está disponible',
        tasks: [
          {
            title: 'Implementar API',
            type: 'implementation',
            branch: 'feat/api',
            validation: 'pnpm test',
          },
          { title: 'Probar flujo', type: 'test' },
        ],
      },
    });
    expect(created.statusCode).toBe(201);
    const objective = responseJson<{
      id: string;
      tasks: { id: string; completed: boolean }[];
      progress: { percent: number };
      status: string;
    }>(created.body);
    expect(objective.progress.percent).toBe(0);
    expect(objective.status).toBe('pending');
    const marked = await app.inject({
      method: 'PATCH',
      url: `/api/objective-tasks/${objective.id}/status`,
      payload: { taskId: objective.tasks[0]!.id, completed: true },
    });
    expect(marked.statusCode).toBe(200);
    const list = await app.inject({ method: 'GET', url: `/api/projects/${project.id}/objectives` });
    expect(list.statusCode).toBe(200);
    expect(list.json()[0]).toMatchObject({
      status: 'in_progress',
      progress: { completed: 1, total: 2, percent: 50 },
    });
    const completed = await app.inject({
      method: 'PATCH',
      url: `/api/objective-tasks/${objective.id}/status`,
      payload: { taskId: objective.tasks[1]!.id, completed: true },
    });
    expect(completed.statusCode).toBe(200);
    const finished = await app.inject({
      method: 'GET',
      url: `/api/projects/${project.id}/objectives`,
    });
    expect(finished.json()[0]).toMatchObject({
      status: 'completed',
      progress: { completed: 2, total: 2, percent: 100 },
    });
    const invalid = await app.inject({
      method: 'POST',
      url: `/api/projects/${project.id}/objectives`,
      payload: { title: 'x', doneWhen: '', tasks: [] },
    });
    expect(invalid.statusCode).toBe(400);
  });

  it('preserves branch hierarchy and associates tasks with their branch', async () => {
    const projectResponse = await app.inject({
      method: 'POST',
      url: '/api/projects',
      payload: { name: 'Hierarchy' },
    });
    const project = responseJson<{ id: string }>(projectResponse.body);
    const rootResponse = await app.inject({
      method: 'POST',
      url: '/api/projects/' + project.id + '/branches',
      payload: { name: 'Product', description: 'Área de producto.' },
    });
    const root = responseJson<{ id: string; branchKind: string }>(rootResponse.body);
    const childResponse = await app.inject({
      method: 'POST',
      url: '/api/projects/' + project.id + '/branches',
      payload: { name: 'API', description: 'Servicios de aplicación.', parentId: root.id },
    });
    const child = responseJson<{ id: string; parentId: string | null; branchKind: string }>(
      childResponse.body,
    );
    const taskResponse = await app.inject({
      method: 'POST',
      url: '/api/branches/' + child.id + '/tasks',
      payload: { title: 'Create projects endpoint' },
    });

    expect(rootResponse.statusCode).toBe(201);
    expect(childResponse.statusCode).toBe(201);
    expect(root.branchKind).toBe('main');
    expect(child.parentId).toBe(root.id);
    expect(child.branchKind).toBe('secondary');
    expect(taskResponse.statusCode).toBe(201);
    const createdTask = responseJson<{
      roadmapTaskKey: string;
      gitBranch: string;
      profile: string;
      provider: string;
    }>(taskResponse.body);
    expect(createdTask).toMatchObject({
      gitBranch: `tarea/${createdTask.roadmapTaskKey}`,
      profile: 'impl',
      provider: 'auto',
    });

    const treeResponse = await app.inject({
      method: 'GET',
      url: '/api/projects/' + project.id,
    });
    const tree = responseJson<{
      branches: Array<{
        id: string;
        parentId: string | null;
        tasks: Array<{ title: string }>;
      }>;
    }>(treeResponse.body);
    expect(tree.branches).toHaveLength(2);
    expect(tree.branches.find((branch) => branch.id === root.id)?.parentId).toBeNull();
    expect(tree.branches.find((branch) => branch.id === child.id)?.tasks[0]?.title).toBe(
      'Create projects endpoint',
    );
    const roadmapTasks = await app.inject({
      method: 'GET',
      url: `/api/projects/${project.id}/roadmap/tasks`,
    });
    expect(
      responseJson<Array<{ taskKey: string; profile: string; provider: string }>>(
        roadmapTasks.body,
      ),
    ).toEqual([
      expect.objectContaining({
        taskKey: createdTask.roadmapTaskKey,
        profile: 'impl',
        provider: 'auto',
      }),
    ]);
  });

  it('persists all explicitly selected branch kinds in the project tree', async () => {
    const project = responseJson<{ id: string }>(
      (
        await app.inject({
          method: 'POST',
          url: '/api/projects',
          payload: { name: 'Branch kinds' },
        })
      ).body,
    );
    const kinds = ['main', 'secondary', 'experimental', 'discarded'] as const;

    for (const branchKind of kinds) {
      const response = await app.inject({
        method: 'POST',
        url: `/api/projects/${project.id}/branches`,
        payload: {
          name: `Branch ${branchKind}`,
          description: `Kind ${branchKind}`,
          branchKind,
        },
      });
      expect(response.statusCode).toBe(201);
      expect(response.json().branchKind).toBe(branchKind);
    }

    const treeResponse = await app.inject({
      method: 'GET',
      url: `/api/projects/${project.id}`,
    });
    expect(
      treeResponse.json().branches.map((branch: { branchKind: string }) => branch.branchKind),
    ).toEqual(kinds);
  });

  it('rejects a branch parent from another project', async () => {
    const first = responseJson<{ id: string }>(
      (
        await app.inject({
          method: 'POST',
          url: '/api/projects',
          payload: { name: 'First' },
        })
      ).body,
    );
    const second = responseJson<{ id: string }>(
      (
        await app.inject({
          method: 'POST',
          url: '/api/projects',
          payload: { name: 'Second' },
        })
      ).body,
    );
    const parent = responseJson<{ id: string }>(
      (
        await app.inject({
          method: 'POST',
          url: '/api/projects/' + first.id + '/branches',
          payload: { name: 'Root', description: 'Rama raíz.' },
        })
      ).body,
    );

    const response = await app.inject({
      method: 'POST',
      url: '/api/projects/' + second.id + '/branches',
      payload: { name: 'Invalid child', description: 'Subrama.', parentId: parent.id },
    });
    expect(response.statusCode).toBe(400);
    expect(responseJson<{ error: { code: string } }>(response.body).error.code).toBe(
      'BRANCH_PROJECT_MISMATCH',
    );
  });

  it('accepts every defined state and rejects an invalid state without changing data', async () => {
    const project = responseJson<{ id: string }>(
      (
        await app.inject({
          method: 'POST',
          url: '/api/projects',
          payload: { name: 'States' },
        })
      ).body,
    );
    const branch = responseJson<{ id: string }>(
      (
        await app.inject({
          method: 'POST',
          url: '/api/projects/' + project.id + '/branches',
          payload: { name: 'Work', description: 'Trabajo principal.' },
        })
      ).body,
    );
    const task = responseJson<{ id: string; status: string }>(
      (
        await app.inject({
          method: 'POST',
          url: '/api/branches/' + branch.id + '/tasks',
          payload: { title: 'Ship' },
        })
      ).body,
    );
    expect(task.status).toBe('pending');

    for (const status of TaskStatusSchema.options) {
      const valid = await app.inject({
        method: 'PATCH',
        url: '/api/tasks/' + task.id + '/status',
        payload: { status },
      });
      expect(valid.statusCode).toBe(200);
      expect(responseJson<{ status: string }>(valid.body).status).toBe(status);
    }

    const invalid = await app.inject({
      method: 'PATCH',
      url: '/api/tasks/' + task.id + '/status',
      payload: { status: 'almost_done' },
    });
    expect(invalid.statusCode).toBe(400);
    const tree = responseJson<{
      branches: Array<{ tasks: Array<{ status: string }> }>;
    }>((await app.inject({ method: 'GET', url: '/api/projects/' + project.id })).body);
    expect(tree.branches[0]?.tasks[0]?.status).toBe('discarded');
  });

  it('returns readable errors for missing records', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/projects/' + randomUUID(),
    });
    expect(response.statusCode).toBe(404);
    expect(responseJson<{ error: { code: string } }>(response.body).error.code).toBe(
      'PROJECT_NOT_FOUND',
    );

    const missingRoute = await app.inject({
      method: 'GET',
      url: '/api/missing',
    });
    expect(missingRoute.statusCode).toBe(404);
    expect(responseJson<{ error: { code: string } }>(missingRoute.body).error.code).toBe(
      'ROUTE_NOT_FOUND',
    );
  });

  it('upserts roadmap tasks idempotently, validates references, and preserves unresolved dependencies', async () => {
    const project = responseJson<{ id: string }>(
      (
        await app.inject({
          method: 'POST',
          url: '/api/projects',
          payload: { name: 'Roadmap API' },
        })
      ).body,
    );
    const branch = responseJson<{ id: string }>(
      (
        await app.inject({
          method: 'POST',
          url: `/api/projects/${project.id}/branches`,
          payload: { name: 'API', description: 'Trabajo de API.' },
        })
      ).body,
    );
    const url = `/api/projects/${project.id}/roadmap/tasks/017`;
    const payload = {
      branchId: branch.id,
      title: 'Backlog API',
      dependencies: ['016'],
      gitBranch: 'tarea/017-api-roadmap-backlog',
      profile: 'mecanico',
      provider: 'codex',
      status: 'pending',
    };
    const created = await app.inject({ method: 'PUT', url, payload });
    expect(created.statusCode).toBe(201);
    const createdTask = responseJson<{
      taskId: string;
      dependencies: string[];
      branchName: string;
      profile: string;
      provider: string;
    }>(created.body);
    expect(createdTask).toMatchObject({
      dependencies: ['016'],
      profile: 'mecanico',
      provider: 'codex',
    });
    expect(createdTask.branchName).toBe('API');
    const repeated = await app.inject({
      method: 'PUT',
      url,
      payload: { ...payload, title: 'Backlog API updated' },
    });
    expect(repeated.statusCode).toBe(200);
    expect(responseJson<{ taskId: string; title: string }>(repeated.body)).toMatchObject({
      taskId: createdTask.taskId,
      title: 'Backlog API updated',
    });
    const listed = await app.inject({
      method: 'GET',
      url: `/api/projects/${project.id}/roadmap/tasks`,
    });
    expect(
      responseJson<
        Array<{ taskKey: string; dependencies: string[]; profile: string; provider: string }>
      >(listed.body),
    ).toEqual([
      expect.objectContaining({
        taskKey: '017',
        dependencies: ['016'],
        profile: 'mecanico',
        provider: 'codex',
      }),
    ]);
    expect(listed.body).not.toMatch(/threadId|worktreePath|worktree/i);
    const selfDependency = await app.inject({
      method: 'PUT',
      url,
      payload: { ...payload, dependencies: ['017'] },
    });
    expect(selfDependency.statusCode).toBe(400);
    const badStatus = await app.inject({
      method: 'PUT',
      url,
      payload: { ...payload, status: 'almost_done' },
    });
    expect(badStatus.statusCode).toBe(400);
    const badBranch = await app.inject({
      method: 'PUT',
      url,
      payload: { ...payload, gitBranch: '../outside' },
    });
    expect(badBranch.statusCode).toBe(400);
    const badProvider = await app.inject({
      method: 'PUT',
      url,
      payload: { ...payload, provider: 'unknown' },
    });
    expect(badProvider.statusCode).toBe(400);
    const privateFields = await app.inject({
      method: 'PUT',
      url,
      payload: {
        ...payload,
        threadId: 't3:private',
        worktreePath: '/private/worktree',
      },
    });
    expect(privateFields.statusCode).toBe(400);
    const missingProject = await app.inject({
      method: 'PUT',
      url: `/api/projects/${randomUUID()}/roadmap/tasks/017`,
      payload,
    });
    expect(missingProject.statusCode).toBe(404);
    const mismatchedProject = responseJson<{ id: string }>(
      (
        await app.inject({
          method: 'POST',
          url: '/api/projects',
          payload: { name: 'Other project' },
        })
      ).body,
    );
    const foreignBranch = responseJson<{ id: string }>(
      (
        await app.inject({
          method: 'POST',
          url: `/api/projects/${mismatchedProject.id}/branches`,
          payload: { name: 'Foreign', description: 'Rama externa.' },
        })
      ).body,
    );
    const branchMismatch = await app.inject({
      method: 'PUT',
      url,
      payload: { ...payload, branchId: foreignBranch.id },
    });
    expect(branchMismatch.statusCode).toBe(400);
    const tree = await app.inject({ method: 'GET', url: `/api/projects/${project.id}` });
    expect(
      responseJson<{
        branches: Array<{ tasks: Array<{ roadmapTaskKey?: string; dependencies?: string[] }> }>;
      }>(tree.body).branches[0]?.tasks[0],
    ).toMatchObject({ roadmapTaskKey: '017', dependencies: ['016'] });
  });

  it('recovers the project, branch, task, and state after restarting the API process', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'branchatlas-restart-'));
    const filePath = join(directory, 'restart.sqlite');
    const port = await new Promise<number>((resolvePort, reject) => {
      const listener = createServer();
      listener.once('error', reject);
      listener.listen(0, '127.0.0.1', () => {
        const address = listener.address();
        if (!address || typeof address === 'string')
          return reject(new Error('Could not allocate a test port'));
        listener.close((error) => (error ? reject(error) : resolvePort(address.port)));
      });
    });
    const environment = {
      ...process.env,
      HOST: '127.0.0.1',
      API_PORT: String(port),
      PORT: String(port),
      BRANCHATLAS_DB_PATH: filePath,
    };
    let child: ChildProcess | undefined;
    const stop = async () => {
      if (!child || child.exitCode !== null) return;
      const exited = once(child, 'exit');
      child.kill();
      await exited;
      child = undefined;
    };
    const start = async () => {
      child = spawn(process.execPath, ['--import', 'tsx', 'src/server.ts'], {
        cwd: process.cwd(),
        env: environment,
        stdio: 'ignore',
      });
      // The API is started twice in this test. Allow cold TypeScript startup
      // under concurrent workspace tests, and poll at a steady interval even
      // when the socket answers before the health route is ready.
      for (let attempt = 0; attempt < 600; attempt += 1) {
        if (child.exitCode !== null) throw new Error('API process exited before becoming ready');
        try {
          const health = await fetch(`http://127.0.0.1:${port}/api/health`);
          if (health.ok) return;
        } catch {
          // Keep retrying below; connection refusal is expected during startup.
        }
        await new Promise((resolveDelay) => setTimeout(resolveDelay, 100));
      }
      throw new Error('API process did not become ready in time');
    };

    try {
      await start();
      const baseUrl = `http://127.0.0.1:${port}`;
      const post = (url: string, payload: unknown) =>
        fetch(`${baseUrl}${url}`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(payload),
        });
      const project = responseJson<{ id: string }>(
        await (await post('/api/projects', { name: 'Survives restart' })).text(),
      );
      const branch = responseJson<{ id: string }>(
        await (
          await post(`/api/projects/${project.id}/branches`, {
            name: 'Persistent branch',
            description: 'A branch preserved across API restarts.',
          })
        ).text(),
      );
      const task = responseJson<{ id: string }>(
        await (
          await post(`/api/branches/${branch.id}/tasks`, {
            title: 'Persistent task',
          })
        ).text(),
      );
      await fetch(`${baseUrl}/api/tasks/${task.id}/status`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ status: 'completed' }),
      });
      const roadmapPut = await fetch(`${baseUrl}/api/projects/${project.id}/roadmap/tasks/017`, {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          branchId: branch.id,
          title: 'Roadmap persisted',
          dependencies: ['016'],
          gitBranch: 'tarea/017',
          profile: 'impl',
          provider: 'auto',
          status: 'working',
        }),
      });
      expect(roadmapPut.status).toBe(201);
      await stop();
      await start();

      const recovered = await fetch(`${baseUrl}/api/projects/${project.id}`);
      const tree = responseJson<{
        project: { name: string };
        branches: Array<{
          name: string;
          tasks: Array<{ title: string; status: string }>;
        }>;
      }>(await recovered.text());
      expect(recovered.status).toBe(200);
      expect(tree.project.name).toBe('Survives restart');
      expect(tree.branches[0]?.name).toBe('Persistent branch');
      expect(tree.branches[0]?.tasks[0]).toMatchObject({
        title: 'Persistent task',
        status: 'completed',
      });
      const roadmapRecovered = await fetch(`${baseUrl}/api/projects/${project.id}/roadmap/tasks`);
      expect(roadmapRecovered.status).toBe(200);
      const recoveredRoadmapTasks = responseJson<
        Array<{
          taskKey: string;
          dependencies: string[];
          status: string;
          provider: string;
        }>
      >(await roadmapRecovered.text());
      expect(recoveredRoadmapTasks.find(({ taskKey }) => taskKey === '017')).toMatchObject({
        dependencies: ['016'],
        status: 'working',
        provider: 'auto',
      });
    } finally {
      await stop();
      await rm(directory, { recursive: true, force: true });
    }
    // Allow two cold starts of up to 30 seconds each plus 30 seconds for persistence under CI load.
  }, 90_000);
});
