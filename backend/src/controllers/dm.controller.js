const { getPrisma } = require('../prisma/client');
const { createNotification } = require('../services/notification.service');

// Get all DM conversations (inbox)
async function getConversations(req, res, next) {
  try {
    const prisma = getPrisma();
    // Get latest message per conversation
    const sent     = await prisma.directMessage.findMany({ where: { senderId:   req.user.id }, select: { receiverId: true } });
    const received = await prisma.directMessage.findMany({ where: { receiverId: req.user.id }, select: { senderId:   true } });

    const partnerIds = [...new Set([
      ...sent.map(m => m.receiverId),
      ...received.map(m => m.senderId)
    ])];

    const conversations = await Promise.all(partnerIds.map(async partnerId => {
      const latest = await prisma.directMessage.findFirst({
        where: {
          OR: [
            { senderId: req.user.id, receiverId: partnerId },
            { senderId: partnerId,   receiverId: req.user.id }
          ]
        },
        orderBy: { createdAt: 'desc' },
        include: { sender: { select: { id:true, name:true, avatarUrl:true, gender:true } } }
      });
      const unread = await prisma.directMessage.count({
        where: { senderId: partnerId, receiverId: req.user.id, status: { not: 'read' } }
      });
      const partner = await prisma.user.findUnique({
        where: { id: partnerId },
        select: { id:true, name:true, avatarUrl:true, gender:true, isOnline:true, lastSeen:true }
      });
      return { partner, latestMessage: latest, unreadCount: unread };
    }));

    res.json({ conversations: conversations.filter(c => c.partner) });
  } catch (err) { next(err); }
}

// Get messages between two users
async function getMessages(req, res, next) {
  try {
    const { partnerId } = req.params;
    const prisma = getPrisma();
    const messages = await prisma.directMessage.findMany({
      where: {
        OR: [
          { senderId: req.user.id, receiverId: partnerId },
          { senderId: partnerId,   receiverId: req.user.id }
        ]
      },
      orderBy: { createdAt: 'asc' },
      take: 100,
      include: { sender: { select: { id:true, name:true, avatarUrl:true, gender:true } } }
    });

    // Mark received messages as read
    await prisma.directMessage.updateMany({
      where: { senderId: partnerId, receiverId: req.user.id, status: { not: 'read' } },
      data: { status: 'read' }
    });

    const partner = await prisma.user.findUnique({
      where: { id: partnerId },
      select: { id:true, name:true, avatarUrl:true, gender:true, isOnline:true, lastSeen:true }
    });

    res.json({ messages, partner });
  } catch (err) { next(err); }
}

// Send DM
async function sendMessage(req, res, next) {
  try {
    const { partnerId } = req.params;
    const { content, type = 'text', gifUrl } = req.body;
    const prisma = getPrisma();

    if (!content && !gifUrl) return res.status(400).json({ error: 'Message cannot be empty' });

    const message = await prisma.directMessage.create({
      data: {
        senderId: req.user.id, receiverId: partnerId,
        content: content || '', type, gifUrl, status: 'sent'
      },
      include: { sender: { select: { id:true, name:true, avatarUrl:true, gender:true } } }
    });

    // Mark as delivered
    await prisma.directMessage.update({ where: { id: message.id }, data: { status: 'delivered' } });

    // Notify receiver
    await createNotification({
      userId: partnerId, type: 'new_message',
      message: `${req.user.name}: ${type === 'gif' ? '🎬 GIF' : content?.slice(0, 40) || 'sent a message'}`,
      metadata: { senderId: req.user.id, senderName: req.user.name, messageId: message.id }
    });

    res.status(201).json({ message: { ...message, status: 'delivered' } });
  } catch (err) { next(err); }
}

// Mark messages as read
async function markRead(req, res, next) {
  try {
    const { partnerId } = req.params;
    const prisma = getPrisma();
    await prisma.directMessage.updateMany({
      where: { senderId: partnerId, receiverId: req.user.id, status: { not: 'read' } },
      data: { status: 'read' }
    });
    res.json({ ok: true });
  } catch (err) { next(err); }
}

module.exports = { getConversations, getMessages, sendMessage, markRead };
