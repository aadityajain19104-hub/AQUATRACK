const jwt = require('jsonwebtoken');
const { getJwtSecret } = require('../middleware/auth.middleware');

let ioInstance = null;

function parseCookieHeader(cookieHeader) {
  if (!cookieHeader) return {};
  return cookieHeader.split(';').reduce((acc, part) => {
    const idx = part.indexOf('=');
    if (idx > -1) {
      const key = part.slice(0, idx).trim();
      const val = decodeURIComponent(part.slice(idx + 1).trim());
      acc[key] = val;
    }
    return acc;
  }, {});
}

function initSocket(io) {
  ioInstance = io;

  io.use((socket, next) => {
    try {
      let token = socket.handshake.auth && socket.handshake.auth.token;
      if (!token && socket.handshake.headers && socket.handshake.headers.cookie) {
        const cookies = parseCookieHeader(socket.handshake.headers.cookie);
        token = cookies.aquatrack_token;
      }
      if (!token) {
        return next(new Error('Authentication required'));
      }
      const payload = jwt.verify(token, getJwtSecret());
      socket.user = { userId: payload.userId, role: payload.role };
      return next();
    } catch (err) {
      return next(new Error('Invalid socket token'));
    }
  });

  io.on('connection', (socket) => {
    const { userId, role } = socket.user;
    socket.join(`user:${userId}`);
    if (role === 'ADMIN') {
      socket.join('admin');
    }

    socket.on('ping', (payload) => {
      socket.emit('pong', {
        received: payload,
        serverTime: new Date().toISOString(),
        userId,
        role,
      });
    });
  });

  return io;
}

function emitToAdmin(event, payload) {
  if (ioInstance) {
    ioInstance.to('admin').emit(event, payload);
  }
}

function emitToUser(userId, event, payload) {
  if (ioInstance && userId) {
    ioInstance.to(`user:${userId}`).emit(event, payload);
  }
}

function getIo() {
  return ioInstance;
}

module.exports = { initSocket, emitToAdmin, emitToUser, getIo };
