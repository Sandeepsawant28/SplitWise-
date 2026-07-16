const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { requireAdmin } = require('../middleware/auth');

// GET /api/admin/stats - Retrieve overall stats and directories
router.get('/stats', requireAdmin, async (req, res) => {
  try {
    const [
      totalUsers,
      totalGroups,
      totalExpenses,
      expenseAggregate,
      settlementAggregate,
      users,
      groups
    ] = await Promise.all([
      prisma.user.count(),
      prisma.group.count(),
      prisma.expense.count(),
      prisma.expense.aggregate({
        _sum: { amount: true }
      }),
      prisma.settlement.aggregate({
        _sum: { amount: true }
      }),
      prisma.user.findMany({
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          avatarUrl: true,
          createdAt: true
        },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.group.findMany({
        include: {
          members: {
            include: {
              user: {
                select: { id: true, name: true, email: true, avatarUrl: true }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      })
    ]);

    res.json({
      metrics: {
        totalUsers,
        totalGroups,
        totalExpenses,
        totalExpensesVolume: expenseAggregate._sum.amount || 0,
        totalSettlementsVolume: settlementAggregate._sum.amount || 0
      },
      users,
      groups: groups.map(g => ({
        id: g.id,
        name: g.name,
        createdBy: g.createdBy,
        createdAt: g.createdAt,
        membersCount: g.members.length,
        members: g.members.map(m => m.user)
      }))
    });
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/admin/users/:id - Securely delete a user (and clean up related data)
router.delete('/users/:id', requireAdmin, async (req, res) => {
  const userId = req.params.id;

  if (userId === req.user.id) {
    return res.status(400).json({ error: 'You cannot delete your own admin account.' });
  }

  try {
    await prisma.$transaction(async (tx) => {
      // 1. Delete all splits belonging to the user
      await tx.expenseSplit.deleteMany({ where: { userId } });

      // 2. Delete all splits belonging to expenses paid by the user
      await tx.expenseSplit.deleteMany({
        where: {
          expense: {
            paidById: userId
          }
        }
      });

      // 3. Delete all expenses paid by the user
      await tx.expense.deleteMany({ where: { paidById: userId } });

      // 4. Delete all settlements paid, received, or created by the user
      await tx.settlement.deleteMany({
        where: {
          OR: [
            { fromUserId: userId },
            { toUserId: userId }
          ]
        }
      });

      // 5. Delete all group memberships for the user
      await tx.groupMember.deleteMany({ where: { userId } });

      // 6. Delete the user itself
      await tx.user.delete({ where: { id: userId } });
    });

    res.json({ message: 'User and all related records successfully deleted.' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/admin/groups/:id - Securely delete a group (cascades memberships, expenses, splits, and settlements)
router.delete('/groups/:id', requireAdmin, async (req, res) => {
  const groupId = req.params.id;

  try {
    await prisma.group.delete({ where: { id: groupId } });
    res.json({ message: 'Group and all associated records successfully deleted.' });
  } catch (error) {
    console.error('Error deleting group:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
