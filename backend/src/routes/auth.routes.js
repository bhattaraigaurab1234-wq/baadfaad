const router = require('express').Router();
const { register, login, me, forgotPassword, resetPassword } = require('../controllers/auth.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

router.post('/register',       register);
router.post('/login',          login);
router.get('/me',              authMiddleware, me);
router.post('/logout',         authMiddleware, (req, res) => res.json({ ok: true }));
router.post('/forgot-password', forgotPassword);
router.post('/reset-password',  resetPassword);

module.exports = router;
