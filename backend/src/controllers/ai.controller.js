const { handleAIQuery } = require('../services/ai.service');

async function query(req, res, next) {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: 'Message required' });
    const reply = await handleAIQuery(message, req.user.id);
    res.json({ reply });
  } catch (err) { next(err); }
}

module.exports = { query };
