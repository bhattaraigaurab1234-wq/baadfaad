const { getPrisma } = require('../prisma/client');
const { splitEqual, splitExact, splitPercentage } = require('../services/split.service');
const { recalculateGroupBalance } = require('../services/balance.service');
const { createNotification } = require('../services/notification.service');

async function getExpense(req, res, next) {
  try {
    const prisma = getPrisma();
    const expense = await prisma.expense.findUnique({
      where: { id: req.params.id },
      include: {
        paidBy: { select: { id:true, name:true, avatarUrl:true } },
        shares: { include: { user: { select: { id:true, name:true } } } }
      }
    });
    if (!expense) return res.status(404).json({ error: 'Expense not found' });
    res.json({ expense });
  } catch (err) { next(err); }
}

async function getExpenses(req, res, next) {
  try {
    const prisma = getPrisma();
    const expenses = await prisma.expense.findMany({
      where: { groupId: req.params.groupId },
      orderBy: { createdAt: 'desc' },
      include: {
        paidBy: { select: { id:true, name:true, avatarUrl:true } },
        shares: { include: { user: { select: { id:true, name:true, avatarUrl:true } } } }
      }
    });
    res.json({ expenses });
  } catch (err) { next(err); }
}

async function createExpense(req, res, next) {
  try {
    const { groupId } = req.params;
    const { title, amount, splitType, splits = [], category } = req.body;
    const prisma = getPrisma();
    if (!amount || parseFloat(amount) <= 0) return res.status(400).json({ error: 'Amount must be greater than Rs. 0' });
    const membership = await prisma.groupMember.findUnique({ where: { groupId_userId: { groupId, userId: req.user.id } } });
    if (!membership) return res.status(403).json({ error: 'Not a member of this group' });
    const members = await prisma.groupMember.findMany({ where: { groupId } });
    const memberIds = members.map(m => m.userId);
    let shareData;
    switch (splitType) {
      case 'equal':      shareData = splitEqual(parseFloat(amount), memberIds); break;
      case 'exact':      shareData = splitExact(parseFloat(amount), splits); break;
      case 'percentage': shareData = splitPercentage(parseFloat(amount), splits); break;
      default: return res.status(400).json({ error: 'Invalid splitType' });
    }
    const expense = await prisma.$transaction(async (tx) => {
      const exp = await tx.expense.create({
        data: {
          groupId, paidById: req.user.id, title,
          totalAmount: parseFloat(amount), splitType, category,
          shares: { create: shareData.map(s => ({ userId: s.userId, shareAmount: parseFloat(s.shareAmount), percentage: s.percentage ? parseFloat(s.percentage) : null })) }
        },
        include: {
          paidBy: { select: { id:true, name:true, avatarUrl:true } },
          shares: { include: { user: { select: { id:true, name:true, avatarUrl:true } } } }
        }
      });
      await recalculateGroupBalance(groupId, tx);
      return exp;
    });
    for (const share of expense.shares) {
      if (share.userId === req.user.id) continue;
      await createNotification({
        userId: share.userId, type: 'expense_added',
        message: req.user.name + ' added "' + title + '" — your share is Rs. ' + parseFloat(share.shareAmount).toLocaleString(),
        metadata: { expenseId: expense.id, groupId, shareAmount: share.shareAmount }
      });
    }
    res.status(201).json({ expense });
  } catch (err) {
    if (err.message && (err.message.includes('must add up') || err.message.includes('must total')))
      return res.status(400).json({ error: err.message });
    next(err);
  }
}

async function updateExpense(req, res, next) {
  try {
    const { id } = req.params;
    const { title, amount, splitType, splits = [], category } = req.body;
    const prisma = getPrisma();
    const expense = await prisma.expense.findUnique({ where: { id }, select: { groupId:true, paidById:true } });
    if (!expense) return res.status(404).json({ error: 'Expense not found' });
    if (expense.paidById !== req.user.id) return res.status(403).json({ error: 'Only the payer can edit this expense' });
    if (!amount || parseFloat(amount) <= 0) return res.status(400).json({ error: 'Amount must be greater than Rs. 0' });
    const members = await prisma.groupMember.findMany({ where: { groupId: expense.groupId } });
    const memberIds = members.map(m => m.userId);
    let shareData;
    switch (splitType) {
      case 'equal':      shareData = splitEqual(parseFloat(amount), memberIds); break;
      case 'exact':      shareData = splitExact(parseFloat(amount), splits); break;
      case 'percentage': shareData = splitPercentage(parseFloat(amount), splits); break;
      default: return res.status(400).json({ error: 'Invalid splitType' });
    }
    const updated = await prisma.$transaction(async (tx) => {
      await tx.expenseShare.deleteMany({ where: { expenseId: id } });
      const exp = await tx.expense.update({
        where: { id },
        data: {
          title, totalAmount: parseFloat(amount), splitType, category,
          shares: { create: shareData.map(s => ({ userId: s.userId, shareAmount: parseFloat(s.shareAmount), percentage: s.percentage ? parseFloat(s.percentage) : null })) }
        },
        include: {
          paidBy: { select: { id:true, name:true, avatarUrl:true } },
          shares: { include: { user: { select: { id:true, name:true, avatarUrl:true } } } }
        }
      });
      await recalculateGroupBalance(expense.groupId, tx);
      return exp;
    });
    res.json({ expense: updated });
  } catch (err) { next(err); }
}

async function deleteExpense(req, res, next) {
  try {
    const prisma = getPrisma();
    const expense = await prisma.expense.findUnique({ where: { id: req.params.id }, select: { groupId:true, paidById:true } });
    if (!expense) return res.status(404).json({ error: 'Expense not found' });
    if (expense.paidById !== req.user.id) return res.status(403).json({ error: 'Only the payer can delete' });
    await prisma.$transaction(async (tx) => {
      await tx.expenseShare.deleteMany({ where: { expenseId: req.params.id } });
      await tx.expense.delete({ where: { id: req.params.id } });
      await recalculateGroupBalance(expense.groupId, tx);
    });
    res.json({ ok: true });
  } catch (err) { next(err); }
}

module.exports = { getExpense, getExpenses, createExpense, updateExpense, deleteExpense };
