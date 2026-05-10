const router = require('express').Router();
const { getMyBalances } = require('../controllers/balance.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

router.use(authMiddleware);
router.get('/me', getMyBalances);

module.exports = router;
