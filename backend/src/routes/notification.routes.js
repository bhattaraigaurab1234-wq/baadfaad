const router = require('express').Router();
const { getNotifications, markRead, markAllRead } = require('../controllers/notification.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

router.use(authMiddleware);
router.get('/',           getNotifications);
router.patch('/read-all', markAllRead);      // ← must be BEFORE /:id/read
router.patch('/:id/read', markRead);

module.exports = router;
