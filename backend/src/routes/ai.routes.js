const router = require('express').Router();
const { query } = require('../controllers/ai.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

router.use(authMiddleware);
router.post('/query', query);

module.exports = router;
