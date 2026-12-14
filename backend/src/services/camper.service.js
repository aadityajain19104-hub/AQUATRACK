const crypto = require('crypto');
const fs = require('fs/promises');
const path = require('path');
const QRCode = require('qrcode');
const prisma = require('../utils/prisma');
const depositService = require('./deposit.service');

const QR_DIR = path.resolve(__dirname, '../../uploads/qr');

async function ensureQrDir() {
  await fs.mkdir(QR_DIR, { recursive: true });
}

function getQrFilePath(camperId) {
  return path.join(QR_DIR, `${camperId}.png`);
}

/**
 * Creates a new camper with a UUID and generates its QR code PNG on disk.
 * Encodes only the camper UUID (ADR-008) and stores the PNG on filesystem (ADR-009).
 */
async function createCamper() {
  await ensureQrDir();
  const id = crypto.randomUUID();
  const filePath = getQrFilePath(id);
  await QRCode.toFile(filePath, id, { width: 300, margin: 2 });

  const camper = await prisma.camper.create({
    data: {
      id,
      qrCode: `/uploads/qr/${id}.png`,
      status: 'AVAILABLE',
    },
    include: {
      assignedToUser: {
        select: { id: true, name: true, phone: true, email: true },
      },
    },
  });

  return camper;
}

async function listCampers() {
  return prisma.camper.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      assignedToUser: {
        select: { id: true, name: true, phone: true, email: true },
      },
    },
  });
}

async function getCamperById(camperId, requester) {
  const camper = await prisma.camper.findUnique({
    where: { id: camperId },
    include: {
      assignedToUser: {
        select: { id: true, name: true, phone: true, email: true },
      },
      history: {
        orderBy: { assignedAt: 'desc' },
        include: {
          user: {
            select: { id: true, name: true, phone: true, email: true },
          },
        },
      },
    },
  });

  if (!camper) {
    const err = new Error('Camper not found');
    err.status = 404;
    throw err;
  }

  if (requester && requester.role !== 'ADMIN' && camper.assignedToUserId !== requester.id) {
    const err = new Error('Forbidden');
    err.status = 403;
    throw err;
  }

  return camper;
}

async function assignCamper(camperId, userId) {
  if (!userId) {
    const err = new Error('userId is required');
    err.status = 400;
    throw err;
  }

  return prisma.$transaction(async (tx) => {
    const camper = await tx.camper.findUnique({ where: { id: camperId } });
    if (!camper) {
      const err = new Error('Camper not found');
      err.status = 404;
      throw err;
    }

    if (camper.status !== 'AVAILABLE') {
      const err = new Error(`Camper cannot be assigned (current status: ${camper.status})`);
      err.status = 409;
      throw err;
    }

    const user = await tx.user.findUnique({ where: { id: userId } });
    if (!user) {
      const err = new Error('Target user not found');
      err.status = 404;
      throw err;
    }

    const now = new Date();

    const updated = await tx.camper.update({
      where: { id: camperId },
      data: {
        status: 'ASSIGNED',
        assignedToUserId: userId,
        assignedAt: now,
      },
      include: {
        assignedToUser: {
          select: { id: true, name: true, phone: true, email: true },
        },
      },
    });

    const historyRow = await tx.camperHistory.create({
      data: {
        camperId,
        userId,
        assignedAt: now,
      },
    });

    return { camper: updated, history: historyRow };
  });
}

async function returnCamper(camperId) {
  return prisma.$transaction(async (tx) => {
    const camper = await tx.camper.findUnique({ where: { id: camperId } });
    if (!camper) {
      const err = new Error('Camper not found');
      err.status = 404;
      throw err;
    }

    if (camper.status !== 'ASSIGNED') {
      const err = new Error('Camper is not currently assigned');
      err.status = 409;
      throw err;
    }

    const now = new Date();

    await tx.camperHistory.updateMany({
      where: { camperId, returnedAt: null },
      data: { returnedAt: now },
    });

    const updated = await tx.camper.update({
      where: { id: camperId },
      data: {
        status: 'AVAILABLE',
        assignedToUserId: null,
        assignedAt: null,
      },
    });

    return { camper: updated };
  });
}

async function markCamperDamaged(camperId, { deductionAmount, reason, userId } = {}) {
  return prisma.$transaction(async (tx) => {
    const camper = await tx.camper.findUnique({ where: { id: camperId } });
    if (!camper) {
      const err = new Error('Camper not found');
      err.status = 404;
      throw err;
    }

    const targetUserId = userId || camper.assignedToUserId;
    const now = new Date();

    if (camper.status === 'ASSIGNED') {
      await tx.camperHistory.updateMany({
        where: { camperId, returnedAt: null },
        data: { returnedAt: now },
      });
    }

    const updated = await tx.camper.update({
      where: { id: camperId },
      data: {
        status: 'DAMAGED',
        assignedToUserId: null,
        assignedAt: null,
      },
    });

    let deduction = null;
    const parsedDeduction = Number(deductionAmount);
    if (targetUserId && Number.isFinite(parsedDeduction) && parsedDeduction > 0) {
      deduction = await depositService.deductDeposit(
        {
          userId: targetUserId,
          amount: parsedDeduction,
          reason: reason || `Camper ${camperId.slice(0, 8)} marked damaged`,
        },
        tx
      );
    }

    return { camper: updated, deduction };
  });
}

module.exports = {
  QR_DIR,
  getQrFilePath,
  createCamper,
  listCampers,
  getCamperById,
  assignCamper,
  returnCamper,
  markCamperDamaged,
};
