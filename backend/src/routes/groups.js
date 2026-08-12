const checkGroupMembership = require('../middleware/checkGroupMembership');
const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { requireAuth } = require('../middleware/auth');
const simplifyDebts = require('../utils/simplifyDebts');
const { notifyGroup, broadcastGroupBalances } = require('../sockets');

// Helper: Fetch full group data for a groupId
async function getGroupData(groupId) {
  const group = await prisma.group.findUnique({
    where: { id: groupId },
    include: {
      members: {
        include: {
          user: {
            select: { id: true, name: true, email: true, avatarUrl: true }
          }
        }
      },
      expenses: {
        include: {
          splits: true,
          paidBy: {
            select: { id: true, name: true, avatarUrl: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      },
      settlements: {
        include: {
          fromUser: { select: { id: true, name: true } },
          toUser:   { select: { id: true, name: true } }
        },
        orderBy: { createdAt: 'desc' }
      }
    }
  });

  if (!group) return null;

  const creator = await prisma.user.findUnique({
    where: { id: group.createdBy },
    select: { id: true, name: true, avatarUrl: true }
  });

  const flattenedMembers = group.members.map(m => m.user);
  const calculations = simplifyDebts(flattenedMembers, group.expenses, group.settlements);

  return {
    group: {
      id: group.id,
      name: group.name,
      createdBy: group.createdBy,
      creator: creator,
      createdAt: group.createdAt
    },
    members: flattenedMembers,
    expenses: group.expenses,
    settlements: group.settlements,
    balances: calculations.balances,
    simplifiedPayments: calculations.payments
  };
}

// GET /api/groups - Get all groups for current user (with net balances)
// No :id param here, so checkGroupMembership doesn't apply — this route
// is inherently scoped to the logged-in user via requireAuth + userId filter.
router.get('/', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;

    const memberships = await prisma.groupMember.findMany({
      where: { userId },
      include: {
        group: {
          include: {
            members: {
              include: {
                user: { select: { id: true, name: true, email: true, avatarUrl: true } }
              }
            },
            expenses: {
              include: { splits: true }
            },
            settlements: true
          }
        }
      }
    });

    const groupsWithBalances = [];

    for (const membership of memberships) {
      const group = membership.group;
      const flattenedMembers = group.members.map(m => m.user);

      const calculations = simplifyDebts(flattenedMembers, group.expenses, group.settlements);
      const userBalance = calculations.balances[userId] || 0;

      groupsWithBalances.push({
        id: group.id,
        name: group.name,
        createdBy: group.createdBy,
        createdAt: group.createdAt,
        userBalance,
        memberCount: flattenedMembers.length,
        members: flattenedMembers.map(m => ({ id: m.id, name: m.name, avatarUrl: m.avatarUrl }))
      });
    }

    res.json(groupsWithBalances);
  } catch (error) {
    console.error('Error fetching groups:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/groups - Create a group
// No :id param — creating a brand new group has nothing to authorize
// membership against yet, so checkGroupMembership doesn't apply here either.
router.post('/', requireAuth, async (req, res) => {
  try {
    const { name } = req.body;
    const userId = req.user.id;

    if (!name) {
      return res.status(400).json({ error: 'Group name is required.' });
    }

    const group = await prisma.$transaction(async (tx) => {
      const g = await tx.group.create({
        data: {
          name,
          createdBy: userId
        }
      });

      await tx.groupMember.create({
        data: {
          userId,
          groupId: g.id
        }
      });

      return g;
    });

    res.status(201).json({
      id: group.id,
      name: group.name,
      createdBy: group.createdBy,
      createdAt: group.createdAt,
      userBalance: 0,
      memberCount: 1,
      members: [{ id: req.user.id, name: req.user.name, avatarUrl: req.user.avatarUrl }]
    });
  } catch (error) {
    console.error('Error creating group:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/groups/:id - Get specific group details
// checkGroupMembership now handles the 403 check — no more duplicated logic here.
router.get('/:id', requireAuth, checkGroupMembership, async (req, res) => {
  try {
    const { id } = req.params;

    const groupData = await getGroupData(id);
    if (!groupData) {
      return res.status(404).json({ error: 'Group not found.' });
    }

    res.json(groupData);
  } catch (error) {
    console.error('Error fetching group detail:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/groups/:id/members - Add a member to a group by email or phone
// checkGroupMembership confirms the REQUESTER is a member before they can
// invite anyone else — same protection as before, now shared/reused instead
// of duplicated.
router.post('/:id/members', requireAuth, checkGroupMembership, async (req, res) => {
  try {
    const { id } = req.params;
    const { email, phone } = req.body;

    if (!email && !phone) {
      return res.status(400).json({ error: 'Email or phone is required.' });
    }

    // Find the user to add
    let userToAdd = null;
    if (email) {
      userToAdd = await prisma.user.findUnique({ where: { email } });
    } else {
      userToAdd = await prisma.user.findUnique({ where: { phone } });
    }

    if (!userToAdd) {
      return res.status(404).json({
        error: `User not found. They must register first.`
      });
    }

    // Check if already in the group
    const existingMembership = await prisma.groupMember.findUnique({
      where: {
        userId_groupId: { userId: userToAdd.id, groupId: id }
      }
    });

    if (existingMembership) {
      return res.status(400).json({ error: 'User is already a member of this group.' });
    }

    await prisma.groupMember.create({
      data: { userId: userToAdd.id, groupId: id }
    });

    notifyGroup(id, 'group_updated', { groupId: id });
    broadcastGroupBalances(id);

    const groupData = await getGroupData(id);
    res.status(201).json(groupData);
  } catch (error) {
    console.error('Error adding member to group:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;