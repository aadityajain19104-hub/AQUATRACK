const fs = require('fs');
const path = require('path');
const request = require('supertest');
const app = require('../../src/app');
const { resetDb, createAdminAndToken, prisma } = require('./helpers');

describe('Campers & Orders API (Integration)', () => {
  beforeEach(async () => {
    await resetDb();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('creates camper with QR, assigns, prevents double-assign (409), and returns closing history', async () => {
    const adminToken = await createAdminAndToken();
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Kiran',
      phone: '+919876543215',
      email: 'kiran@test.local',
      password: 'password123',
    });

    const createRes = await request(app)
      .post('/api/campers')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(createRes.statusCode).toBe(201);
    const camperId = createRes.body.camper.id;
    const qrFile = path.resolve(__dirname, '../../uploads/qr', `${camperId}.png`);
    expect(fs.existsSync(qrFile)).toBe(true);

    const assignRes = await request(app)
      .patch(`/api/campers/${camperId}/assign`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ userId: reg.body.user.id });
    expect(assignRes.statusCode).toBe(200);
    expect(assignRes.body.camper.status).toBe('ASSIGNED');

    const doubleAssign = await request(app)
      .patch(`/api/campers/${camperId}/assign`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ userId: reg.body.user.id });
    expect(doubleAssign.statusCode).toBe(409);

    const returnRes = await request(app)
      .patch(`/api/campers/${camperId}/return`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(returnRes.statusCode).toBe(200);
    expect(returnRes.body.camper.status).toBe('AVAILABLE');

    const details = await request(app)
      .get(`/api/campers/${camperId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(details.body.camper.history[0].returnedAt).toBeTruthy();

    fs.rmSync(qrFile, { force: true });
  });

  it('creates order after deposit, updates status to DELIVERED, generates invoice & chat messages', async () => {
    const adminToken = await createAdminAndToken();
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Amit',
      phone: '+919876543216',
      email: 'amit@test.local',
      password: 'password123',
    });
    const userToken = reg.body.token;

    const blockedOrder = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        type: 'NEW_CAMPER',
        locationLat: 26.9124,
        locationLng: 75.7873,
        locationLabel: 'Main Bazar',
      });
    expect(blockedOrder.statusCode).toBe(403);

    await request(app)
      .post('/api/deposit/pay')
      .set('Authorization', `Bearer ${userToken}`);

    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        type: 'NEW_CAMPER',
        locationLat: 26.9124,
        locationLng: 75.7873,
        locationLabel: 'Main Bazar',
      });
    expect(orderRes.statusCode).toBe(201);
    const orderId = orderRes.body.order.id;

    const deliverRes = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'DELIVERED' });
    expect(deliverRes.statusCode).toBe(200);
    expect(deliverRes.body.order.invoiceUrl).toBe(`/api/invoices/${orderId}`);

    const chatRes = await request(app)
      .get(`/api/chat/${reg.body.user.id}`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(chatRes.statusCode).toBe(200);
    expect(chatRes.body.messages.some((m) => m.messageType === 'INVOICE')).toBe(true);

    const invoiceRes = await request(app)
      .get(`/api/invoices/${orderId}`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(invoiceRes.statusCode).toBe(200);
    expect(invoiceRes.headers['content-type']).toContain('application/pdf');
  });
});
