const { getPrisma } = require('../prisma/client');

async function getMessages(req, res, next) {
  try {
    const { groupId } = req.params;
    const prisma = getPrisma();

    // verify member
    const member = await prisma.groupMember.findUnique({
      where: { groupId_userId: { groupId, userId: req.user.id } }
    });
    if (!member) return res.status(403).json({ error: 'Not a member of this group' });

    const messages = await prisma.message.findMany({
      where: { groupId },
      orderBy: { createdAt: 'asc' },
      take: 100,
      include: {
        user: { select: { id: true, name: true, avatarUrl: true, gender: true } }
      }
    });
    res.json({ messages });
  } catch (err) { next(err); }
}

async function sendMessage(req, res, next) {
  try {
    const { groupId } = req.params;
    const { content } = req.body;
    const prisma = getPrisma();

    if (!content || !content.trim()) return res.status(400).json({ error: 'Message cannot be empty' });

    const member = await prisma.groupMember.findUnique({
      where: { groupId_userId: { groupId, userId: req.user.id } }
    });
    if (!member) return res.status(403).json({ error: 'Not a member of this group' });

    const message = await prisma.message.create({
      data: { groupId, userId: req.user.id, content: content.trim() },
      include: {
        user: { select: { id: true, name: true, avatarUrl: true, gender: true } }
      }
    });
    res.status(201).json({ message });
  } catch (err) { next(err); }
}

module.exports = { getMessages, sendMessage };
