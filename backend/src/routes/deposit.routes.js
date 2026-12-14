const express = require('express');
const depositController = require('../controllers/deposit.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireAdmin } = require('../middleware/admin.middleware');

const router = express.Router();

router.post('/pay', authenticate, depositController.pay);
router.get('/balance', authenticate, depositController.balance);
router.post('/deduct', authenticate, requireAdmin, depositController.deduct);

module.exports = router;
