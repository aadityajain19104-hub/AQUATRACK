const express = require('express');
const chatController = require('../controllers/chat.controller');
const { authenticate } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/:userId', authenticate, chatController.getHistory);

module.exports = router;
