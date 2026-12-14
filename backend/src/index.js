const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const { initSocket } = require('./utils/socket');

const PORT = process.env.PORT || 4000;
const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:3000';

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: corsOrigin.split(',').map((origin) => origin.trim()),
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    credentials: true,
  },
});

initSocket(io);

server.listen(PORT, '0.0.0.0', () => {
  console.log(`AquaTrack backend listening on port ${PORT}`);
});
