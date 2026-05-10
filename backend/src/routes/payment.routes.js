const router = require('express').Router();
const { initiatePayment, esewaSuccess, esewaFailure, simulatePayment, getPaymentHistory } = require('../controllers/payment.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

// eSewa callbacks (no auth — called by eSewa server)
router.get('/esewa/success', esewaSuccess);
router.get('/esewa/failure', esewaFailure);

// Authenticated routes
router.use(authMiddleware);
router.post('/initiate',  initiatePayment);
router.post('/simulate',  simulatePayment);
router.get('/history',    getPaymentHistory);

module.exports = router;
