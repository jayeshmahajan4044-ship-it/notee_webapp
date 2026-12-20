import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { connectTestDb, clearTestDb, closeTestDb } from './setup.js';

describe('Phase 4: Task Management & Dashboard APIs', () => {
  beforeAll(async () => {
    await connectTestDb();
  });

  afterEach(async () => {
    await clearTestDb();
  });

  afterAll(async () => {
    await closeTestDb();
  });

  async function createAuthenticatedAgent(name, email) {
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send({
      name,
      email,
      password: 'Password123!',
    });
    return agent;
  }

  it('requires authentication for all task and dashboard routes', async () => {
    const tasksRes = await request(app).get('/api/tasks');
    const statsRes = await request(app).get('/api/dashboard/stats');
    expect(tasksRes.status).toBe(401);
    expect(statsRes.status).toBe(401);
  });

  it('supports full Task CRUD while preserving unchanged fields on PATCH', async () => {
    const agent = await createAuthenticatedAgent('Alice', 'alice@example.com');

    const createRes = await agent.post('/api/tasks').send({
      title: 'Prepare sprint demo',
      description: 'Slides and live walkthrough',
      priority: 'High',
      status: 'To Do',
      dueDate: new Date().toISOString(),
    });

    expect(createRes.status).toBe(201);
    const taskId = createRes.body.data.task.id;
    expect(createRes.body.data.task.title).toBe('Prepare sprint demo');

    const getRes = await agent.get(`/api/tasks/${taskId}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.data.task.priority).toBe('High');

    const patchRes = await agent.patch(`/api/tasks/${taskId}`).send({
      status: 'Completed',
    });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.task.status).toBe('Completed');
    expect(patchRes.body.data.task.title).toBe('Prepare sprint demo');
    expect(patchRes.body.data.task.priority).toBe('High');

    const deleteRes = await agent.delete(`/api/tasks/${taskId}`);
    expect(deleteRes.status).toBe(200);

    const afterDelete = await agent.get(`/api/tasks/${taskId}`);
    expect(afterDelete.status).toBe(404);
  });

  it('enforces strict user ownership isolation across tasks and stats', async () => {
    const alice = await createAuthenticatedAgent('Alice', 'alice@example.com');
    const bob = await createAuthenticatedAgent('Bob', 'bob@example.com');

    const aliceTask = await alice.post('/api/tasks').send({
      title: 'Alice private task',
      priority: 'High',
    });
    const taskId = aliceTask.body.data.task.id;

    const bobList = await bob.get('/api/tasks');
    expect(bobList.status).toBe(200);
    expect(bobList.body.data.tasks).toHaveLength(0);

    const bobGet = await bob.get(`/api/tasks/${taskId}`);
    expect(bobGet.status).toBe(404);

    const bobPatch = await bob.patch(`/api/tasks/${taskId}`).send({ status: 'Completed' });
    expect(bobPatch.status).toBe(404);

    const bobDelete = await bob.delete(`/api/tasks/${taskId}`);
    expect(bobDelete.status).toBe(404);

    const bobStats = await bob.get('/api/dashboard/stats');
    expect(bobStats.body.data.stats.totalTasks).toBe(0);
  });

  it('filters, searches, sorts, and computes accurate database dashboard stats', async () => {
    const agent = await createAuthenticatedAgent('Carol', 'carol@example.com');

    const now = new Date();
    const yesterday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 1, 12));
    const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 12));
    const tomorrow = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 12));

    await agent.post('/api/tasks').send({
      title: 'Overdue report',
      priority: 'High',
      status: 'To Do',
      dueDate: yesterday.toISOString(),
    });
    await agent.post('/api/tasks').send({
      title: 'Today standup notes',
      priority: 'Medium',
      status: 'In Progress',
      dueDate: today.toISOString(),
    });
    await agent.post('/api/tasks').send({
      title: 'Tomorrow planning',
      priority: 'Low',
      status: 'To Do',
      dueDate: tomorrow.toISOString(),
    });
    await agent.post('/api/tasks').send({
      title: 'Finished cleanup',
      priority: 'Low',
      status: 'Completed',
      dueDate: yesterday.toISOString(),
    });

    const searchRes = await agent.get('/api/tasks?search=standup');
    expect(searchRes.body.data.tasks).toHaveLength(1);
    expect(searchRes.body.data.tasks[0].title).toBe('Today standup notes');

    const overdueRes = await agent.get('/api/tasks?view=overdue');
    expect(overdueRes.body.data.tasks).toHaveLength(1);
    expect(overdueRes.body.data.tasks[0].title).toBe('Overdue report');

    const highPriorityRes = await agent.get('/api/tasks?priority=Low&sortBy=dueDate&order=asc');
    expect(highPriorityRes.body.data.tasks).toHaveLength(2);
    expect(highPriorityRes.body.data.tasks[0].title).toBe('Finished cleanup');

    const statsRes = await agent.get('/api/dashboard/stats');
    expect(statsRes.status).toBe(200);
    expect(statsRes.body.data.stats).toMatchObject({
      totalTasks: 4,
      completedTasks: 1,
      pendingTasks: 3,
      overdueTasks: 1,
      todaysTasks: 1,
      upcomingTasks: 1,
    });
    expect(statsRes.body.data.stats.recentActivity).toHaveLength(4);
  });

  it('rejects invalid task payloads and malformed task IDs with 400', async () => {
    const agent = await createAuthenticatedAgent('Dan', 'dan@example.com');

    const emptyTitle = await agent.post('/api/tasks').send({ title: '' });
    expect(emptyTitle.status).toBe(400);

    const badId = await agent.get('/api/tasks/not-a-valid-object-id');
    expect(badId.status).toBe(400);
  });
});
