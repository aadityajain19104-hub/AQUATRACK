const express = require('express');
const camperController = require('../controllers/camper.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireAdmin } = require('../middleware/admin.middleware');

const router = express.Router();

router.post('/', authenticate, requireAdmin, camperController.create);
router.get('/', authenticate, requireAdmin, camperController.list);
router.get('/:id', authenticate, camperController.getOne);
router.get('/:id/qr', authenticate, requireAdmin, camperController.downloadQr);
router.patch('/:id/assign', authenticate, requireAdmin, camperController.assign);
router.patch('/:id/return', authenticate, requireAdmin, camperController.returnOne);
router.patch('/:id/damage', authenticate, requireAdmin, camperController.damage);

module.exports = router;
