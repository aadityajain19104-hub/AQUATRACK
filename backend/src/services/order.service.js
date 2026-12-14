const prisma = require('../utils/prisma');
const chatService = require('./chat.service');
const invoiceService = require('./invoice.service');
const { emitToAdmin, emitToUser } = require('../utils/socket');

const VALID_TYPES = ['NEW_CAMPER', 'EXCHANGE', 'REFILL'];
const VALID_STATUSES = ['REQUESTED', 'CONFIRMED', 'EN_ROUTE', 'DELIVERED', 'CANCELLED'];

function getOrderPrice(type) {
  const prices = {
    NEW_CAMPER: Number(process.env.PRICE_NEW_CAMPER) || 150,
    EXCHANGE: Number(process.env.PRICE_EXCHANGE) || 40,
    REFILL: Number(process.env.PRICE_REFILL) || 30,
  };
  return prices[type] || 40;
}

async function createOrder(user, { type, locationLat, locationLng, locationLabel }) {
  if (!VALID_TYPES.includes(type)) {
    const err = new Error(`Invalid order type. Expected one of: ${VALID_TYPES.join(', ')}`);
    err.status = 400;
    throw err;
  }

  const lat = Number(locationLat);
  const lng = Number(locationLng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || !locationLabel || !String(locationLabel).trim()) {
    const err = new Error('Valid locationLat, locationLng, and locationLabel are required');
    err.status = 400;
    throw err;
  }

  const cleanLabel = String(locationLabel).trim();
  const amount = getOrderPrice(type);

  const result = await prisma.$transaction(async (tx) => {
    const order = await tx.order.create({
      data: {
        userId: user.id,
        type,
        status: 'REQUESTED',
        amount,
        locationLat: lat,
        locationLng: lng,
        locationLabel: cleanLabel,
        lastUsedLat: user.lastUsedLat,
        lastUsedLng: user.lastUsedLng,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
            depositBalance: true,
          },
        },
        camper: {
          select: { id: true, status: true },
        },
      },
    });

    await tx.user.update({
      where: { id: user.id },
      data: {
        lastUsedLat: lat,
        lastUsedLng: lng,
        lastUsedLabel: cleanLabel,
      },
    });

    const actionMessage = await chatService.createMessage(
      {
        userId: user.id,
        orderId: order.id,
        sender: 'USER',
        messageType: 'ACTION',
        body: `Requested: ${chatService.formatOrderType(type)} (${cleanLabel})`,
      },
      tx
    );

    const systemMessage = await chatService.createMessage(
      {
        userId: user.id,
        orderId: order.id,
        sender: 'SYSTEM',
        messageType: 'STATUS',
        body: chatService.buildStatusMessage(order, 'REQUESTED'),
      },
      tx
    );

    return { order, messages: [actionMessage, systemMessage] };
  });

  emitToAdmin('order:new', { order: result.order });
  result.messages.forEach((msg) => emitToUser(user.id, 'chat:message', { message: msg }));

  return result;
}

async function listOrders({ includeAll = false } = {}) {
  const where = includeAll
    ? {}
    : { status: { in: ['REQUESTED', 'CONFIRMED', 'EN_ROUTE'] } };

  return prisma.order.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          phone: true,
          email: true,
          depositBalance: true,
        },
      },
      camper: {
        select: { id: true, status: true },
      },
    },
  });
}

async function listUserOrders(userId) {
  return prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: {
      camper: {
        select: { id: true, status: true },
      },
    },
  });
}

async function updateOrderStatus(orderId, { status, camperId }) {
  if (!VALID_STATUSES.includes(status)) {
    const err = new Error(`Invalid status. Expected one of: ${VALID_STATUSES.join(', ')}`);
    err.status = 400;
    throw err;
  }

  const existing = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      user: true,
    },
  });

  if (!existing) {
    const err = new Error('Order not found');
    err.status = 404;
    throw err;
  }

  const updateData = { status };
  if (camperId) {
    updateData.camperId = camperId;
  }

  let updatedOrder = await prisma.order.update({
    where: { id: orderId },
    data: updateData,
    include: {
      user: {
        select: {
          id: true,
          name: true,
          phone: true,
          email: true,
          depositPaid: true,
          depositBalance: true,
        },
      },
      camper: {
        select: { id: true, status: true },
      },
    },
  });

  const statusMsg = await chatService.createMessage({
    userId: updatedOrder.userId,
    orderId: updatedOrder.id,
    sender: 'SYSTEM',
    messageType: 'STATUS',
    body: chatService.buildStatusMessage(updatedOrder, status),
  });

  const emittedMessages = [statusMsg];

  if (status === 'DELIVERED') {
    const { invoiceUrl } = await invoiceService.generateInvoicePdf({
      order: updatedOrder,
      user: updatedOrder.user,
    });

    updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: { invoiceUrl },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
            depositPaid: true,
            depositBalance: true,
          },
        },
        camper: {
          select: { id: true, status: true },
        },
      },
    });

    const invoiceMsg = await chatService.createMessage({
      userId: updatedOrder.userId,
      orderId: updatedOrder.id,
      sender: 'SYSTEM',
      messageType: 'INVOICE',
      body: `Invoice ready for order #${updatedOrder.id.slice(0, 8).toUpperCase()} (Rs. ${updatedOrder.amount}).`,
      invoiceUrl,
    });
    emittedMessages.push(invoiceMsg);
  }

  emitToUser(updatedOrder.userId, 'order:updated', { order: updatedOrder });
  emitToAdmin('order:updated', { order: updatedOrder });
  emittedMessages.forEach((msg) => emitToUser(updatedOrder.userId, 'chat:message', { message: msg }));

  return { order: updatedOrder, messages: emittedMessages };
}

async function markOrderReached(orderId) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) {
    const err = new Error('Order not found');
    err.status = 404;
    throw err;
  }

  const updatedOrder = await prisma.order.update({
    where: { id: orderId },
    data: { reachedAt: new Date() },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          phone: true,
          email: true,
          depositBalance: true,
        },
      },
    },
  });

  const msg = await chatService.createMessage({
    userId: updatedOrder.userId,
    orderId: updatedOrder.id,
    sender: 'SYSTEM',
    messageType: 'STATUS',
    body: chatService.buildStatusMessage(updatedOrder, 'REACHED'),
  });

  emitToUser(updatedOrder.userId, 'order:reached', {
    orderId: updatedOrder.id,
    message: msg.body,
    locationLabel: updatedOrder.locationLabel,
  });
  emitToUser(updatedOrder.userId, 'chat:message', { message: msg });
  emitToAdmin('order:updated', { order: updatedOrder });

  return { order: updatedOrder, message: msg };
}

module.exports = {
  VALID_TYPES,
  VALID_STATUSES,
  getOrderPrice,
  createOrder,
  listOrders,
  listUserOrders,
  updateOrderStatus,
  markOrderReached,
};
