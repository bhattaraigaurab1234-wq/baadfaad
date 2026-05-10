const { getPrisma } = require('../prisma/client');

async function getNotifications(req, res, next) {
  try {
    const prisma = getPrisma();
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      take: 50
    });
    res.json({ notifications });
  } catch (err) { next(err); }
}

async function markRead(req, res, next) {
  try {
    const prisma = getPrisma();
    await prisma.notification.updateMany({
      where: { id: req.params.id, userId: req.user.id },
      data: { isRead: true }
    });
    res.json({ ok: true });
  } catch (err) { next(err); }
}

async function markAllRead(req, res, next) {
  try {
    const prisma = getPrisma();
    const result = await prisma.notification.updateMany({
      where: { userId: req.user.id, isRead: false },
      data: { isRead: true }
    });
    res.json({ ok: true, updated: result.count });
  } catch (err) { next(err); }
}

module.exports = { getNotifications, markRead, markAllRead };
