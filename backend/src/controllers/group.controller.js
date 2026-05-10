const { getPrisma } = require('../prisma/client');
const { createNotification } = require('../services/notification.service');

async function getGroups(req, res, next) {
  try {
    const prisma = getPrisma();
    const memberships = await prisma.groupMember.findMany({
      where: { userId: req.user.id },
      include: {
        group: {
          include: {
            members: { include: { user: { select: { id: true, name: true, avatarUrl: true, gender: true } } } },
            _count: { select: { expenses: true } }
          }
        }
      }
    });
    const groups = await Promise.all(memberships.map(async m => {
      const balances = await prisma.balance.findMany({
        where: { groupId: m.groupId, OR: [{ owerId: req.user.id }, { oweeId: req.user.id }] }
      });
      let netBalance = 0;
      for (const b of balances) {
        if (b.owerId === req.user.id) netBalance -= parseFloat(b.amount);
        else netBalance += parseFloat(b.amount);
      }
      return { ...m.group, netBalance: netBalance.toFixed(2) };
    }));
    res.json({ groups });
  } catch (err) { next(err); }
}

async function createGroup(req, res, next) {
  try {
    const { name, description, memberEmails = [] } = req.body;
    const prisma = getPrisma();
    const group = await prisma.$transaction(async (tx) => {
      const g = await tx.group.create({ data: { name, description, createdBy: req.user.id } });
      await tx.groupMember.create({ data: { groupId: g.id, userId: req.user.id, role: 'admin' } });
      for (const email of memberEmails) {
        // Only add users who are REGISTERED in the app
        const user = await tx.user.findUnique({ where: { email } });
        if (user && user.id !== req.user.id) {
          await tx.groupMember.create({ data: { groupId: g.id, userId: user.id, role: 'member' } });
          await createNotification({
            userId: user.id, type: 'added_to_group',
            message: `${req.user.name} added you to "${name}"`,
            metadata: { groupId: g.id, groupName: name }
          });
        }
        // Silently skip non-registered emails (no error thrown)
      }
      return g;
    });
    const full = await prisma.group.findUnique({
      where: { id: group.id },
      include: { members: { include: { user: { select: { id: true, name: true, avatarUrl: true, gender: true } } } } }
    });
    res.status(201).json({ group: full });
  } catch (err) { next(err); }
}

async function getGroup(req, res, next) {
  try {
    const prisma = getPrisma();
    const member = await prisma.groupMember.findUnique({
      where: { groupId_userId: { groupId: req.params.id, userId: req.user.id } }
    });
    if (!member) return res.status(403).json({ error: 'Not a member of this group' });
    const group = await prisma.group.findUnique({
      where: { id: req.params.id },
      include: {
        members: { include: { user: { select: { id: true, name: true, email: true, avatarUrl: true, gender: true } } } },
        expenses: {
          orderBy: { createdAt: 'desc' }, take: 20,
          include: { paidBy: { select: { id: true, name: true, avatarUrl: true } }, shares: true }
        }
      }
    });
    res.json({ group });
  } catch (err) { next(err); }
}

async function addMember(req, res, next) {
  try {
    const { email } = req.body;
    const prisma = getPrisma();
    // Only add registered users
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(404).json({ error: 'No Baadfaad account found with that email. They need to register first.' });
    const existing = await prisma.groupMember.findUnique({
      where: { groupId_userId: { groupId: req.params.id, userId: user.id } }
    });
    if (existing) return res.status(409).json({ error: 'User is already in this group' });
    const member = await prisma.groupMember.create({
      data: { groupId: req.params.id, userId: user.id, role: 'member' },
      include: { user: { select: { id: true, name: true, avatarUrl: true, gender: true } } }
    });
    const group = await prisma.group.findUnique({ where: { id: req.params.id }, select: { name: true } });
    // Notify only the added registered user
    await createNotification({
      userId: user.id, type: 'added_to_group',
      message: `${req.user.name} added you to "${group.name}"`,
      metadata: { groupId: req.params.id }
    });
    res.status(201).json({ member });
  } catch (err) { next(err); }
}

module.exports = { getGroups, createGroup, getGroup, addMember };
