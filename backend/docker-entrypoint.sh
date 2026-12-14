#!/bin/sh
set -e

echo "Waiting for PostgreSQL..."
node -e "
const net = require('net');
const url = new URL(process.env.DATABASE_URL);
const host = url.hostname;
const port = Number(url.port || 5432);
function check() {
  const socket = net.createConnection({ host, port });
  socket.on('connect', () => { socket.end(); process.exit(0); });
  socket.on('error', () => { setTimeout(check, 1000); });
}
check();
"

echo "Running Prisma schema push / migrations..."
npx prisma db push

echo "Seeding admin user..."
node src/seed.js

exec "$@"
