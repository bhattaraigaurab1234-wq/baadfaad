const { getPrisma } = require('../prisma/client');
const { buildEsewaFormData, verifyEsewaPayment } = require('../services/esewa.service');
const { recalculateGroupBalance } = require('../services/balance.service');
const { createNotification } = require('../services/notification.service');
const { logPayment } = require('../utils/logger');

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

async function initiatePayment(req, res, next) {
  try {
    const { groupId, payeeId, amount } = req.body;
    const prisma = getPrisma();

    if (!amount || parseFloat(amount) <= 0) {
      return res.status(400).json({ error: 'Amount must be greater than Rs. 0' });
    }

    const txn = await prisma.transaction.create({
      data: {
        groupId, payerId: req.user.id, payeeId,
        amount: parseFloat(amount), status: 'pending', paymentMethod: 'esewa'
      }
    });

    const formData = buildEsewaFormData({ amount: parseFloat(amount), transactionId: txn.id });
    logPayment('payment_initiated', { transactionId: txn.id, amount, payerId: req.user.id, payeeId });
    res.json({ transaction: txn, esewaFormData: formData });
  } catch (err) { next(err); }
}

async function esewaSuccess(req, res) {
  const { oid, amt, refId } = req.query;
  try {
    const isValid = await verifyEsewaPayment({ oid, amt, refId });
    if (!isValid) {
      logPayment('payment_verification_failed', { oid, amt, refId });
      return res.redirect(`${FRONTEND_URL}/settle/failed`);
    }
    await markTransactionSuccess(oid, refId, amt);
    logPayment('payment_success', { oid, amt, refId });
    res.redirect(`${FRONTEND_URL}/settle/success?ref=${refId}&amt=${amt}`);
  } catch (err) {
    console.error('eSewa callback error:', err);
    res.redirect(`${FRONTEND_URL}/settle/failed`);
  }
}

async function esewaFailure(req, res) {
  const { oid } = req.query;
  const prisma = getPrisma();
  try {
    await prisma.transaction.update({ where: { id: oid }, data: { status: 'failed' } });
    logPayment('payment_failed', { oid });
  } catch {}
  res.redirect(`${FRONTEND_URL}/settle/failed`);
}

async function simulatePayment(req, res, next) {
  try {
    const { transactionId } = req.body;
    const fakeRef = 'SIMULATED-' + Date.now();
    await markTransactionSuccess(transactionId, fakeRef, null);
    logPayment('payment_simulated', { transactionId });
    res.json({ ok: true, ref: fakeRef });
  } catch (err) { next(err); }
}

async function markTransactionSuccess(transactionId, refId, amount) {
  const prisma = getPrisma();
  await prisma.$transaction(async (tx) => {
    const txn = await tx.transaction.update({
      where: { id: transactionId },
      data: { status: 'success', esewaRefId: refId, settledAt: new Date() }
    });
    // Mark payer's shares in group as settled
    await tx.expenseShare.updateMany({
      where: { userId: txn.payerId, isSettled: false, expense: { groupId: txn.groupId } },
      data:  { isSettled: true }
    });
    await recalculateGroupBalance(txn.groupId, tx);
    const payerUser = await tx.user.findUnique({ where: { id: txn.payerId }, select: { name: true } });
    const amt = amount || txn.amount;
    await createNotification({
      userId: txn.payeeId, type: 'settled',
      message: `${payerUser.name} paid you Rs. ${parseFloat(amt).toLocaleString()}`,
      metadata: { transactionId, groupId: txn.groupId }
    });
  });
}

async function getPaymentHistory(req, res, next) {
  try {
    const prisma = getPrisma();
    const transactions = await prisma.transaction.findMany({
      where: { OR: [{ payerId: req.user.id }, { payeeId: req.user.id }] },
      orderBy: { createdAt: 'desc' },
      include: {
        payer: { select: { id: true, name: true, avatarUrl: true } },
        payee: { select: { id: true, name: true, avatarUrl: true } },
        group: { select: { id: true, name: true } }
      }
    });
    res.json({ transactions });
  } catch (err) { next(err); }
}

module.exports = { initiatePayment, esewaSuccess, esewaFailure, simulatePayment, getPaymentHistory };
