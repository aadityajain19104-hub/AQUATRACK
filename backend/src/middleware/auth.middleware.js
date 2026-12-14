const jwt = require('jsonwebtoken');
const prisma = require('../utils/prisma');

function getJwtSecret() {
  return process.env.JWT_SECRET || 'dev_insecure_fallback_secret_set_env';
}

function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (req.cookies && req.cookies.aquatrack_token) {
    return req.cookies.aquatrack_token;
  }
  return null;
}

/**
 * Verifies the JWT from Authorization header or httpOnly cookie and attaches req.user.
 */
async function authenticate(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const payload = jwt.verify(token, getJwtSecret());
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        role: true,
        depositPaid: true,
        depositAmount: true,
        depositBalance: true,
        lastUsedLat: true,
        lastUsedLng: true,
        lastUsedLabel: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(401).json({ error: 'User account not found' });
    }

    req.user = user;
    req.token = token;
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

module.exports = { authenticate, getJwtSecret, extractToken };
