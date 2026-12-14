const orderService = require('../services/order.service');

async function create(req, res, next) {
  try {
    const result = await orderService.createOrder(req.user, req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

async function list(req, res, next) {
  try {
    const includeAll = req.query.all === 'true';
    const orders = await orderService.listOrders({ includeAll });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
}

async function listMine(req, res, next) {
  try {
    const orders = await orderService.listUserOrders(req.user.id);
    res.json({ orders });
  } catch (err) {
    next(err);
  }
}

async function updateStatus(req, res, next) {
  try {
    const result = await orderService.updateOrderStatus(req.params.id, req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function markReached(req, res, next) {
  try {
    const result = await orderService.markOrderReached(req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = { create, list, listMine, updateStatus, markReached };
