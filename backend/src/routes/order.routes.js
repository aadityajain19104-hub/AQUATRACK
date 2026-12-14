const express = require('express');
const orderController = require('../controllers/order.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireAdmin } = require('../middleware/admin.middleware');
const { requireDepositPaid } = require('../middleware/deposit.middleware');

const router = express.Router();

router.post('/', authenticate, requireDepositPaid, orderController.create);
router.get('/mine', authenticate, orderController.listMine);
router.get('/', authenticate, requireAdmin, orderController.list);
router.patch('/:id/status', authenticate, requireAdmin, orderController.updateStatus);
router.post('/:id/reached', authenticate, requireAdmin, orderController.markReached);

module.exports = router;
