const router = require('express').Router();
const { getGroups, createGroup, getGroup, addMember } = require('../controllers/group.controller');
const { authMiddleware } = require('../middleware/auth.middleware');
const { getExpenses, createExpense } = require('../controllers/expense.controller');
const { getGroupBalances } = require('../controllers/balance.controller');

router.use(authMiddleware);
router.get('/',                   getGroups);
router.post('/',                  createGroup);
router.get('/:id',                getGroup);
router.post('/:id/members',       addMember);
router.get('/:groupId/expenses',  getExpenses);
router.post('/:groupId/expenses', createExpense);
router.get('/:groupId/balances',  getGroupBalances);

module.exports = router;
