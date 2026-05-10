const { getPrisma } = require('../prisma/client');
const { createNotification } = require('../services/notification.service');

// Search users to add as friend
async function searchUsers(req, res, next) {
  try {
    const { q } = req.query;
    if (!q || q.length < 2) return res.json({ users: [] });
    const prisma = getPrisma();
    const users = await prisma.user.findMany({
      where: {
        AND: [
          { NOT: { id: req.user.id } },
          { OR: [
            { name:  { contains: q } },
            { email: { contains: q } }
          ]}
        ]
      },
      select: { id: true, name: true, email: true, avatarUrl: true, gender: true },
      take: 10
    });
    // Add friendship status for each
    const friendships = await prisma.friendship.findMany({
      where: {
        OR: [
          { requesterId: req.user.id },
          { addresseeId: req.user.id }
        ]
      }
    });
    const withStatus = users.map(u => {
      const f = friendships.find(f =>
        (f.requesterId === req.user.id && f.addresseeId === u.id) ||
        (f.addresseeId === req.user.id && f.requesterId === u.id)
      );
      return { ...u, friendStatus: f?.status || null, friendshipId: f?.id || null,
               iRequested: f?.requesterId === req.user.id }
    });
    res.json({ users: withStatus });
  } catch (err) { next(err); }
}

// Send friend request
async function sendRequest(req, res, next) {
  try {
    const { addresseeId } = req.body;
    const prisma = getPrisma();
    const existing = await prisma.friendship.findFirst({
      where: { OR: [
        { requesterId: req.user.id, addresseeId },
        { requesterId: addresseeId, addresseeId: req.user.id }
      ]}
    });
    if (existing) return res.status(409).json({ error: 'Friend request already exists' });
    const friendship = await prisma.friendship.create({
      data: { requesterId: req.user.id, addresseeId }
    });
    await createNotification({
      userId: addresseeId, type: 'friend_request',
      message: `${req.user.name} sent you a friend request`,
      metadata: { friendshipId: friendship.id, requesterId: req.user.id, requesterName: req.user.name }
    });
    res.status(201).json({ friendship });
  } catch (err) { next(err); }
}

// Accept / reject friend request
async function respondRequest(req, res, next) {
  try {
    const { id } = req.params;
    const { action } = req.body; // accept | reject
    const prisma = getPrisma();
    const friendship = await prisma.friendship.findUnique({ where: { id } });
    if (!friendship || friendship.addresseeId !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    const updated = await prisma.friendship.update({
      where: { id },
      data: { status: action === 'accept' ? 'accepted' : 'rejected' }
    });
    if (action === 'accept') {
      await createNotification({
        userId: friendship.requesterId, type: 'friend_accepted',
        message: `${req.user.name} accepted your friend request! 🎉`,
        metadata: { friendshipId: id }
      });
    }
    res.json({ friendship: updated });
  } catch (err) { next(err); }
}

// Get my friends list
async function getFriends(req, res, next) {
  try {
    const prisma = getPrisma();
    const friendships = await prisma.friendship.findMany({
      where: {
        status: 'accepted',
        OR: [{ requesterId: req.user.id }, { addresseeId: req.user.id }]
      },
      include: {
        requester: { select: { id: true, name: true, avatarUrl: true, gender: true, isOnline: true, lastSeen: true } },
        addressee: { select: { id: true, name: true, avatarUrl: true, gender: true, isOnline: true, lastSeen: true } }
      }
    });
    const friends = friendships.map(f => ({
      friendshipId: f.id,
      friend: f.requesterId === req.user.id ? f.addressee : f.requester
    }));
    res.json({ friends });
  } catch (err) { next(err); }
}

// Get pending requests
async function getPending(req, res, next) {
  try {
    const prisma = getPrisma();
    const pending = await prisma.friendship.findMany({
      where: { addresseeId: req.user.id, status: 'pending' },
      include: {
        requester: { select: { id: true, name: true, avatarUrl: true, gender: true } }
      }
    });
    res.json({ pending });
  } catch (err) { next(err); }
}

module.exports = { searchUsers, sendRequest, respondRequest, getFriends, getPending };
