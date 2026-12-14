const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const prisma = require('./utils/prisma');
const healthRoutes = require('./routes/healthRoutes');
const authRoutes = require('./routes/auth.routes');
const depositRoutes = require('./routes/deposit.routes');
const camperRoutes = require('./routes/camper.routes');
const orderRoutes = require('./routes/order.routes');
const chatRoutes = require('./routes/chat.routes');
const invoiceRoutes = require('./routes/invoice.routes');
const userRoutes = require('./routes/user.routes');

const app = express();

const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:3000';
app.use(
  cors({
    origin: corsOrigin.split(',').map((origin) => origin.trim()),
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json());

app.use('/api', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/deposit', depositRoutes);
app.use('/api/campers', camperRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/users', userRoutes);

app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }
  const status = err.status || 500;
  if (status >= 500) {
    console.error('Unhandled error:', err);
  }
  return res.status(status).json({
    error: err.message || 'Internal server error',
  });
});

module.exports = app;
module.exports.prisma = prisma;
