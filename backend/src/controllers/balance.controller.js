const { getPrisma } = require('../prisma/client');

async function getGroupBalances(req, res, next) {
  try {
    const prisma = getPrisma();
    const balances = await prisma.balance.findMany({
      where: { groupId: req.params.groupId },
      include: {
        ower: { select: { id: true, name: true, avatarUrl: true } },
        owee: { select: { id: true, name: true, avatarUrl: true } }
      }
    });
    res.json({ balances });
  } catch (err) { next(err); }
}

async function getMyBalances(req, res, next) {
  try {
    const prisma = getPrisma();
    const balances = await prisma.balance.findMany({
      where: { OR: [{ owerId: req.user.id }, { oweeId: req.user.id }] },
      include: {
        group:  { select: { id: true, name: true } },
        ower:   { select: { id: true, name: true, avatarUrl: true } },
        owee:   { select: { id: true, name: true, avatarUrl: true } }
      }
    });
    res.json({ balances });
  } catch (err) { next(err); }
}

module.exports = { getGroupBalances, getMyBalances };
