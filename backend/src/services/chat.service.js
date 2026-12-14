const prisma = require('../utils/prisma');

const ORDER_TYPE_LABELS = {
  NEW_CAMPER: 'New Water Camper',
  EXCHANGE: 'Camper Exchange',
  REFILL: 'Camper Refill',
};

function formatOrderType(type) {
  return ORDER_TYPE_LABELS[type] || type;
}

function buildStatusMessage(order, eventType) {
  const shortId = order.id.slice(0, 8).toUpperCase();
  const typeLabel = formatOrderType(order.type);

  switch (eventType) {
    case 'REQUESTED':
      return `Order #${shortId} received for ${typeLabel} at "${order.locationLabel}". Waiting for confirmation.`;
    case 'CONFIRMED':
      return `Order #${shortId} (${typeLabel}) is confirmed! A camper is being prepared for dispatch.`;
    case 'EN_ROUTE':
      return `Your delivery for order #${shortId} is en route to "${order.locationLabel}".`;
    case 'REACHED':
      return `Rider has reached your location ("${order.locationLabel}") for order #${shortId}.`;
    case 'DELIVERED':
      return `Order #${shortId} has been delivered! Thank you for using AquaTrack.`;
    case 'CANCELLED':
      return `Order #${shortId} has been cancelled.`;
    default:
      return `Order #${shortId} status updated to ${eventType}.`;
  }
}

async function createMessage(
  { userId, orderId = null, sender = 'SYSTEM', messageType = 'STATUS', body = null, invoiceUrl = null },
  txClient = null
) {
  const db = txClient || prisma;
  return db.chatMessage.create({
    data: {
      userId,
      orderId,
      sender,
      messageType,
      body,
      invoiceUrl,
    },
  });
}

async function getUserChatHistory(targetUserId, requester) {
  if (requester.role !== 'ADMIN' && requester.id !== targetUserId) {
    const err = new Error('Forbidden');
    err.status = 403;
    throw err;
  }

  return prisma.chatMessage.findMany({
    where: { userId: targetUserId },
    orderBy: { createdAt: 'asc' },
  });
}

module.exports = {
  ORDER_TYPE_LABELS,
  formatOrderType,
  buildStatusMessage,
  createMessage,
  getUserChatHistory,
};
