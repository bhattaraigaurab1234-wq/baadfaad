const router = require('express').Router();
const { getConversations, getMessages, sendMessage, markRead } = require('../controllers/dm.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

router.use(authMiddleware);
router.get('/',                       getConversations);
router.get('/:partnerId',             getMessages);
router.post('/:partnerId',            sendMessage);
router.patch('/:partnerId/read',      markRead);

module.exports = router;
