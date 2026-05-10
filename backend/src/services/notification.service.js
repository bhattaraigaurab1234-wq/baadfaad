const { getPrisma } = require('../prisma/client');

async function createNotification({ userId, type, message, metadata }) {
  const prisma = getPrisma();
  return prisma.notification.create({
    data: { userId, type, message, metadata: metadata || {} }
  });
}

// Notify all group members except excludeUserId
async function notifyGroupMembers({ groupId, excludeUserId, specificUserId, type, message, metadata }) {
  const prisma = getPrisma();

  // If specificUserId provided, just notify that one user
  if (specificUserId) {
    return createNotification({ userId: specificUserId, type, message, metadata });
  }

  const members = await prisma.groupMember.findMany({
    where: { groupId, NOT: { userId: excludeUserId } },
    select: { userId: true }
  });
  return Promise.all(members.map(m => createNotification({ userId: m.userId, type, message, metadata })));
}

module.exports = { createNotification, notifyGroupMembers };
