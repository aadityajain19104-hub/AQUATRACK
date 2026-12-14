const request = require('supertest');
const app = require('../../src/app');
const { resetDb, createAdminAndToken, prisma } = require('./helpers');

describe('Auth API (Integration)', () => {
  beforeEach(async () => {
    await resetDb();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('POST /api/auth/register creates USER and returns JWT', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Ramesh',
      phone: '+919876543210',
      email: 'ramesh@test.local',
      password: 'password123',
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.role).toBe('USER');
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it('POST /api/auth/login verifies credentials and returns JWT', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Sita',
      phone: '+919876543211',
      email: 'sita@test.local',
      password: 'password123',
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'sita@test.local',
      password: 'password123',
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.email).toBe('sita@test.local');
  });

  it('rejects protected route with 401 when no JWT is sent', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.statusCode).toBe(401);
  });

  it('rejects admin route with 403 when called with USER JWT', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      name: 'User',
      phone: '+919876543212',
      email: 'user@test.local',
      password: 'password123',
    });

    const res = await request(app)
      .get('/api/orders')
      .set('Authorization', `Bearer ${reg.body.token}`);

    expect(res.statusCode).toBe(403);
  });

  it('allows ADMIN JWT on admin routes', async () => {
    const adminToken = await createAdminAndToken();
    const res = await request(app)
      .get('/api/orders')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
  });
});
