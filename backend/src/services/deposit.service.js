const prisma = require('../utils/prisma');
const { getDefaultDepositAmount } = require('./auth.service');

/**
 * Marks a user's one-time security deposit as paid inside a DB transaction.
 */
async function payDeposit(userId) {
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({ where: { id: userId } });
    if (!user) {
      const err = new Error('User not found');
      err.status = 404;
      throw err;
    }

    if (user.depositPaid) {
      const err = new Error('Security deposit is already paid');
      err.status = 409;
      throw err;
    }

    const amount = user.depositAmount > 0 ? user.depositAmount : getDefaultDepositAmount();

    const updatedUser = await tx.user.update({
      where: { id: userId },
      data: {
        depositPaid: true,
        depositAmount: amount,
        depositBalance: amount,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        depositPaid: true,
        depositAmount: true,
        depositBalance: true,
      },
    });

    const transaction = await tx.depositTransaction.create({
      data: {
        userId,
        type: 'PAY',
        amount,
        balanceAfter: amount,
        reason: 'One-time refundable security deposit paid',
      },
    });

    return { user: updatedUser, transaction };
  });
}

async function getBalance(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      depositPaid: true,
      depositAmount: true,
      depositBalance: true,
      depositTransactions: {
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!user) {
    const err = new Error('User not found');
    err.status = 404;
    throw err;
  }

  return {
    depositPaid: user.depositPaid,
    depositAmount: user.depositAmount,
    depositBalance: user.depositBalance,
    transactions: user.depositTransactions,
  };
}

/**
 * Atomically deducts an amount from a user's security deposit and records the reason.
 */
async function deductDeposit({ userId, amount, reason }, txClient = null) {
  const parsedAmount = Number(amount);
  if (!userId || !Number.isFinite(parsedAmount) || parsedAmount <= 0 || !reason || !String(reason).trim()) {
    const err = new Error('Valid userId, positive amount, and reason are required');
    err.status = 400;
    throw err;
  }

  const run = async (tx) => {
    const user = await tx.user.findUnique({ where: { id: userId } });
    if (!user) {
      const err = new Error('User not found');
      err.status = 404;
      throw err;
    }

    if (!user.depositPaid) {
      const err = new Error('User has not paid a security deposit');
      err.status = 400;
      throw err;
    }

    if (user.depositBalance < parsedAmount) {
      const err = new Error(`Insufficient deposit balance (${user.depositBalance} available)`);
      err.status = 400;
      throw err;
    }

    const newBalance = user.depositBalance - parsedAmount;

    const updatedUser = await tx.user.update({
      where: { id: userId },
      data: { depositBalance: newBalance },
      select: {
        id: true,
        name: true,
        email: true,
        depositPaid: true,
        depositAmount: true,
        depositBalance: true,
      },
    });

    const transaction = await tx.depositTransaction.create({
      data: {
        userId,
        type: 'DEDUCT',
        amount: parsedAmount,
        balanceAfter: newBalance,
        reason: String(reason).trim(),
      },
    });

    return { user: updatedUser, transaction };
  };

  if (txClient) {
    return run(txClient);
  }
  return prisma.$transaction(run);
}

module.exports = { payDeposit, getBalance, deductDeposit };
