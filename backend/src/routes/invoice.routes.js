const express = require('express');
const invoiceController = require('../controllers/invoice.controller');
const { authenticate } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/:orderId', authenticate, invoiceController.downloadInvoice);

module.exports = router;
