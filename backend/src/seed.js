const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const bcrypt = require('bcryptjs');
const prisma = require('./utils/prisma');

/**
 * Seeds the single ADMIN user using credentials from environment variables.
 */
async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME || 'AquaTrack Admin';
  const phone = process.env.ADMIN_PHONE || '+919876543210';

  if (!email || !password) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in environment variables');
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const admin = await prisma.user.upsert({
    where: { email: email.toLowerCase().trim() },
    update: {
      name,
      phone,
      passwordHash,
      role: 'ADMIN',
      depositPaid: true,
      depositAmount: 0,
      depositBalance: 0,
    },
    create: {
      name,
      phone,
      email: email.toLowerCase().trim(),
      passwordHash,
      role: 'ADMIN',
      depositPaid: true,
      depositAmount: 0,
      depositBalance: 0,
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
    },
  });

  return admin;
}

if (require.main === module) {
  seedAdmin()
    .then((admin) => {
      console.log('Seeded admin user:', admin.email);
      return prisma.$disconnect();
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      prisma.$disconnect().finally(() => process.exit(1));
    });
}

module.exports = { seedAdmin };
