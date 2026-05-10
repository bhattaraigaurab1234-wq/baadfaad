const router = require('express').Router();
const { deleteExpense, updateExpense, getExpense } = require('../controllers/expense.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

router.use(authMiddleware);
router.get('/:id',    getExpense);
router.patch('/:id',  updateExpense);
router.delete('/:id', deleteExpense);

module.exports = router;
