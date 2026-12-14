const chatService = require('../services/chat.service');

async function getHistory(req, res, next) {
  try {
    const messages = await chatService.getUserChatHistory(req.params.userId, req.user);
    res.json({ messages });
  } catch (err) {
    next(err);
  }
}

module.exports = { getHistory };
