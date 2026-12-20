import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { connectTestDb, clearTestDb, closeTestDb } from './setup.js';

describe('Phase 3: Authentication API', () => {
  beforeAll(async () => {
    await connectTestDb();
  });

  afterEach(async () => {
    await clearTestDb();
  });

  afterAll(async () => {
    await closeTestDb();
  });

  const sampleUser = {
    name: 'Grace Hopper',
    email: 'grace@example.com',
    password: 'Password123!',
  };

  it('registers a user, sets httpOnly cookie, and hides passwordHash', async () => {
    const res = await request(app).post('/api/auth/register').send(sampleUser);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('grace@example.com');
    expect(res.body.data.user.passwordHash).toBeUndefined();
    expect(res.headers['set-cookie']).toBeDefined();
    expect(res.headers['set-cookie'][0]).toContain('token=');
    expect(res.headers['set-cookie'][0]).toContain('HttpOnly');
  });

  it('rejects duplicate email registration with 409', async () => {
    await request(app).post('/api/auth/register').send(sampleUser);
    const res = await request(app).post('/api/auth/register').send(sampleUser);

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('rejects invalid registration input with 400', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'G',
      email: 'not-an-email',
      password: '123',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(Array.isArray(res.body.details)).toBe(true);
  });

  it('logs in with valid credentials and rejects invalid credentials', async () => {
    await request(app).post('/api/auth/register').send(sampleUser);

    const badPass = await request(app).post('/api/auth/login').send({
      email: sampleUser.email,
      password: 'WrongPassword!',
    });
    expect(badPass.status).toBe(401);

    const unknownUser = await request(app).post('/api/auth/login').send({
      email: 'nobody@example.com',
      password: sampleUser.password,
    });
    expect(unknownUser.status).toBe(401);

    const ok = await request(app).post('/api/auth/login').send({
      email: sampleUser.email,
      password: sampleUser.password,
    });
    expect(ok.status).toBe(200);
    expect(ok.body.data.user.email).toBe(sampleUser.email);
    expect(ok.headers['set-cookie'][0]).toContain('token=');
  });

  it('protects GET /api/auth/me and supports logout', async () => {
    const unauth = await request(app).get('/api/auth/me');
    expect(unauth.status).toBe(401);

    const agent = request.agent(app);
    await agent.post('/api/auth/register').send(sampleUser);

    const meRes = await agent.get('/api/auth/me');
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe(sampleUser.email);

    const logoutRes = await agent.post('/api/auth/logout');
    expect(logoutRes.status).toBe(200);

    const meAfterLogout = await agent.get('/api/auth/me');
    expect(meAfterLogout.status).toBe(401);
  });
});
