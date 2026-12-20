import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { User } from '../src/models/user.model.js';
import { Task } from '../src/models/task.model.js';
import { connectTestDb, clearTestDb, closeTestDb } from './setup.js';

describe('Phase 2: Models & Core Error Handling', () => {
  beforeAll(async () => {
    await connectTestDb();
  });

  afterEach(async () => {
    await clearTestDb();
  });

  afterAll(async () => {
    await closeTestDb();
  });

  it('creates a User and strips passwordHash from JSON serialization', async () => {
    const user = await User.create({
      name: 'Ada Lovelace',
      email: 'ADA@Example.com',
      passwordHash: 'hashed-secret',
    });

    expect(user.email).toBe('ada@example.com');
    const json = user.toJSON();
    expect(json.id).toBeDefined();
    expect(json._id).toBeUndefined();
    expect(json.passwordHash).toBeUndefined();
  });

  it('enforces unique email constraint on User', async () => {
    await User.init();
    await User.create({
      name: 'User One',
      email: 'dup@example.com',
      passwordHash: 'hash1',
    });

    await expect(
      User.create({
        name: 'User Two',
        email: 'dup@example.com',
        passwordHash: 'hash2',
      })
    ).rejects.toMatchObject({ code: 11000 });
  });

  it('creates a Task with defaults and validates enums', async () => {
    const user = await User.create({
      name: 'Task Owner',
      email: 'owner@example.com',
      passwordHash: 'hash',
    });

    const task = await Task.create({
      userId: user._id,
      title: 'Write schema tests',
    });

    expect(task.priority).toBe('Medium');
    expect(task.status).toBe('To Do');
    expect(task.description).toBe('');
    expect(task.dueDate).toBeNull();

    await expect(
      Task.create({
        userId: user._id,
        title: 'Invalid priority',
        priority: 'Urgent',
      })
    ).rejects.toThrow();
  });

  it('returns 404 JSON for unknown routes via centralized error handler', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Route not found');
  });

  it('returns 400 JSON for malformed JSON payloads', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": "bad-json"');
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Malformed JSON payload');
  });
});
