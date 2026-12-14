const request = require('supertest');
const bcrypt = require('bcryptjs');
const app = require('../../src/app');
const prisma = require('../../src/utils/prisma');

async function resetDb() {
  await prisma.chatMessage.deleteMany();
  await prisma.order.deleteMany();
  await prisma.camperHistory.deleteMany();
  await prisma.camper.deleteMany();
  await prisma.depositTransaction.deleteMany();
  await prisma.user.deleteMany();
}

async function createAdminAndToken() {
  const passwordHash = await bcrypt.hash('admin_pass_123', 10);
  await prisma.user.create({
    data: {
      name: 'Test Admin',
      phone: '+919999999999',
      email: 'admin@test.local',
      passwordHash,
      role: 'ADMIN',
      depositPaid: true,
      depositAmount: 0,
      depositBalance: 0,
    },
  });
  const loginRes = await request(app)
    .post('/api/auth/login')
    .send({ email: 'admin@test.local', password: 'admin_pass_123' });
  return loginRes.body.token;
}

module.exports = { resetDb, createAdminAndToken, prisma };
