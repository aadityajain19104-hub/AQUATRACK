const express = require('express');
const prisma = require('../utils/prisma');

const router = express.Router();

router.get('/health', async (req, res) => {
  let dbStatus = 'disconnected';
  try {
    await prisma.$queryRaw`SELECT 1`;
    dbStatus = 'connected';
  } catch (err) {
    dbStatus = `error: ${err.message}`;
  }

  res.json({
    status: 'ok',
    service: 'aquatrack-backend',
    database: dbStatus,
    timestamp: new Date().toISOString(),
  });
});

router.get('/ping', (req, res) => {
  res.json({
    message: 'pong from AquaTrack Express backend',
    timestamp: new Date().toISOString(),
  });
});

router.post('/ping', (req, res) => {
  res.status(200).json({
    message: 'POST JSON received',
    echo: req.body,
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
