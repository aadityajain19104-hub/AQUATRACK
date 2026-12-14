const request = require('supertest');
const app = require('../../src/app');
const { resetDb, createAdminAndToken, prisma } = require('./helpers');

describe('Deposit API (Integration)', () => {
  beforeEach(async () => {
    await resetDb();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('POST /api/deposit/pay marks deposit paid and records transaction', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Mohan',
      phone: '+919876543213',
      email: 'mohan@test.local',
      password: 'password123',
    });

    const payRes = await request(app)
      .post('/api/deposit/pay')
      .set('Authorization', `Bearer ${reg.body.token}`);

    expect(payRes.statusCode).toBe(200);
    expect(payRes.body.user.depositPaid).toBe(true);
    expect(payRes.body.user.depositBalance).toBeGreaterThan(0);

    const balRes = await request(app)
      .get('/api/deposit/balance')
      .set('Authorization', `Bearer ${reg.body.token}`);

    expect(balRes.statusCode).toBe(200);
    expect(balRes.body.transactions).toHaveLength(1);
    expect(balRes.body.transactions[0].type).toBe('PAY');
  });

  it('POST /api/deposit/deduct atomically reduces balance and logs reason', async () => {
    const adminToken = await createAdminAndToken();
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Geeta',
      phone: '+919876543214',
      email: 'geeta@test.local',
      password: 'password123',
    });

    await request(app)
      .post('/api/deposit/pay')
      .set('Authorization', `Bearer ${reg.body.token}`);

    const deductRes = await request(app)
      .post('/api/deposit/deduct')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        userId: reg.body.user.id,
        amount: 150,
        reason: 'Broken dispenser tap',
      });

    expect(deductRes.statusCode).toBe(200);
    expect(deductRes.body.user.depositBalance).toBe(350);
    expect(deductRes.body.transaction.reason).toBe('Broken dispenser tap');
  });
});
