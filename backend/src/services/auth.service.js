const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../utils/prisma');
const { getJwtSecret } = require('../middleware/auth.middleware');

const BCRYPT_ROUNDS = 10;

function getDefaultDepositAmount() {
  const parsed = Number(process.env.SECURITY_DEPOSIT_AMOUNT);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 500;
}

function signToken(user) {
  return jwt.sign(
    { userId: user.id, role: user.role },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
}

function sanitizeUser(user) {
  const { passwordHash, ...safe } = user;
  return safe;
}

async function getHelplinePhone() {
  if (process.env.ADMIN_PHONE) {
    return process.env.ADMIN_PHONE;
  }
  const admin = await prisma.user.findFirst({
    where: { role: 'ADMIN' },
    select: { phone: true },
  });
  return admin?.phone || '+919876543210';
}

async function registerUser({ name, phone, email, password }) {
  if (!name || !phone || !email || !password) {
    const err = new Error('Name, phone, email, and password are required');
    err.status = 400;
    throw err;
  }
  if (String(password).length < 6) {
    const err = new Error('Password must be at least 6 characters');
    err.status = 400;
    throw err;
  }

  const normalizedEmail = String(email).toLowerCase().trim();
  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existing) {
    const err = new Error('An account with this email already exists');
    err.status = 409;
    throw err;
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const depositAmount = getDefaultDepositAmount();

  const user = await prisma.user.create({
    data: {
      name: String(name).trim(),
      phone: String(phone).trim(),
      email: normalizedEmail,
      passwordHash,
      role: 'USER',
      depositPaid: false,
      depositAmount,
      depositBalance: 0,
    },
  });

  const token = signToken(user);
  const helplinePhone = await getHelplinePhone();
  return { token, user: sanitizeUser(user), helplinePhone };
}

async function loginUser({ email, password }) {
  if (!email || !password) {
    const err = new Error('Email and password are required');
    err.status = 400;
    throw err;
  }

  const normalizedEmail = String(email).toLowerCase().trim();
  const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (!user) {
    const err = new Error('Invalid email or password');
    err.status = 401;
    throw err;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    const err = new Error('Invalid email or password');
    err.status = 401;
    throw err;
  }

  const token = signToken(user);
  const helplinePhone = await getHelplinePhone();
  return { token, user: sanitizeUser(user), helplinePhone };
}

module.exports = {
  registerUser,
  loginUser,
  signToken,
  getHelplinePhone,
  getDefaultDepositAmount,
};
