const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
// If your project already has a shared prisma client (e.g. in ../db.js or
// ../prismaClient.js), require that instead of creating a new one here —
// you don't want multiple PrismaClient instances in one app.

async function checkGroupMembership(req, res, next) {
  const userId = req.user.id; // set by Passport after JWT auth
  // Your routes use :id (not :groupId) for the group's ID — support both
  // so this middleware works regardless of which param name a route uses.
  const groupId = req.params.groupId || req.params.id;

  try {
    const membership = await prisma.groupMember.findUnique({
      where: {
        userId_groupId: { userId, groupId },
      },
    });

    if (!membership) {
      return res.status(403).json({ error: 'Not a member of this group' });
    }

    next();
  } catch (err) {
    next(err); // handled by your global error handler in server.js
  }
}

module.exports = checkGroupMembership;