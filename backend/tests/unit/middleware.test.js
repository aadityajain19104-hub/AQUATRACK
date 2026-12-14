const request = require('supertest');
const jwt = require('jsonwebtoken');

jest.mock('../../src/utils/prisma', () => ({
  $queryRaw: jest.fn().mockResolvedValue([{ '?column?': 1 }]),
  user: {
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  order: {
    findMany: jest.fn(),
  },
  $transaction: jest.fn(),
}));

const prisma = require('../../src/utils/prisma');
const app = require('../../src/app');
const { getJwtSecret } = require('../../src/middleware/auth.middleware');

describe('Auth, Role & Deposit Middleware (Unit / Supertest)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('GET /api/ping returns 200', async () => {
    const res = await request(app).get('/api/ping');
    expect(res.statusCode).toBe(200);
    expect(res.body.message).toContain('AquaTrack');
  });

  it('returns 401 when accessing protected route without JWT', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.statusCode).toBe(401);
  });

  it('returns 403 when regular USER accesses admin-only endpoint', async () => {
    const userToken = jwt.sign({ userId: 'user-1', role: 'USER' }, getJwtSecret());
    prisma.user.findUnique.mockResolvedValue({
      id: 'user-1',
      name: 'Regular User',
      phone: '+911234567890',
      email: 'user@example.com',
      role: 'USER',
      depositPaid: true,
      depositAmount: 500,
      depositBalance: 500,
    });

    const res = await request(app)
      .get('/api/orders')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toBe(403);
  });

  it('returns 403 when unpaid user tries to create an order', async () => {
    const userToken = jwt.sign({ userId: 'user-2', role: 'USER' }, getJwtSecret());
    prisma.user.findUnique.mockResolvedValue({
      id: 'user-2',
      name: 'Unpaid User',
      phone: '+911234567890',
      email: 'unpaid@example.com',
      role: 'USER',
      depositPaid: false,
      depositAmount: 500,
      depositBalance: 0,
    });

    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        type: 'REFILL',
        locationLat: 26.9124,
        locationLng: 75.7873,
        locationLabel: 'Ward 2',
      });

    expect(res.statusCode).toBe(403);
    expect(res.body.code).toBe('DEPOSIT_REQUIRED');
  });

  it('allows ADMIN user onto admin endpoint', async () => {
    const adminToken = jwt.sign({ userId: 'admin-1', role: 'ADMIN' }, getJwtSecret());
    prisma.user.findUnique.mockResolvedValue({
      id: 'admin-1',
      name: 'Admin',
      phone: '+919876543210',
      email: 'admin@aquatrack.local',
      role: 'ADMIN',
      depositPaid: true,
      depositAmount: 0,
      depositBalance: 0,
    });
    prisma.order.findMany.mockResolvedValue([]);

    const res = await request(app)
      .get('/api/orders')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.orders).toEqual([]);
  });
});
