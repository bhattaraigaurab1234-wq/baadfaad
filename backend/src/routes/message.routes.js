const router = require('express').Router({ mergeParams: true });
const { getMessages, sendMessage } = require('../controllers/message.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

router.use(authMiddleware);
router.get('/',  getMessages);
router.post('/', sendMessage);

module.exports = router;
