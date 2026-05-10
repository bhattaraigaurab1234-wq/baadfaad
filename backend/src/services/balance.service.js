const { getPrisma } = require('../prisma/client');

async function recalculateGroupBalance(groupId, tx) {
  const prisma = tx || getPrisma();
  const shares = await prisma.expenseShare.findMany({
    where: { expense: { groupId }, isSettled: false },
    include: { expense: { select: { paidById: true } } }
  });

  // Build net balance map
  const netMap = {};
  for (const share of shares) {
    const payerId = share.expense.paidById;
    const owerId  = share.userId;
    if (payerId === owerId) continue;
    const key = `${owerId}|||${payerId}|||${groupId}`;
    netMap[key] = (netMap[key] || 0) + parseFloat(share.shareAmount);
  }

  // Delete existing balances for group then re-create
  await prisma.balance.deleteMany({ where: { groupId } });
  for (const [key, amount] of Object.entries(netMap)) {
    if (amount <= 0) continue;
    const [owerId, oweeId] = key.split('|||');
    await prisma.balance.create({ data: { groupId, owerId, oweeId, amount } });
  }
}

module.exports = { recalculateGroupBalance };
