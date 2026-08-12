const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { requireAuth } = require('../middleware/auth');
const checkGroupMembership = require('../middleware/checkGroupMembership');
const { notifyGroup, broadcastGroupBalances } = require('../sockets');

// POST /api/groups/:groupId/expenses - Add an expense
// checkGroupMembership confirms the requester belongs to this group before
// they can add an expense to it.
router.post('/:groupId/expenses', requireAuth, checkGroupMembership, async (req, res) => {
  try {
    const { groupId } = req.params;
    const { description, amount, paidById, category, splitType, splits } = req.body;
    const currentUserId = req.user.id;

    if (!description || !amount || amount <= 0) {
      return res.status(400).json({ error: 'Please provide description and a positive amount.' });
    }

    const finalPaidById = paidById || currentUserId;
    const finalCategory = category || 'general';
    const finalSplitType = splitType || 'EQUAL';

    // Get all group members for default equal splitting
    const groupMembers = await prisma.groupMember.findMany({ where: { groupId } });

    if (groupMembers.length === 0) {
      return res.status(400).json({ error: 'Group has no members.' });
    }

    // Calculate splits
    let finalSplits = [];
    if (splits && Array.isArray(splits) && splits.length > 0) {
      const splitSum = splits.reduce((sum, s) => sum + s.amountOwed, 0);
      if (Math.abs(splitSum - amount) > 0.05) {
        return res.status(400).json({ error: 'Sum of splits must equal total expense amount.' });
      }
      finalSplits = splits;
    } else {
      // Split equally
      const equalShare = Math.round((amount / groupMembers.length) * 100) / 100;
      let sum = 0;
      groupMembers.forEach((member, index) => {
        let owed = equalShare;
        if (index === groupMembers.length - 1) {
          owed = Math.round((amount - sum) * 100) / 100;
        } else {
          sum += equalShare;
        }
        finalSplits.push({ userId: member.userId, amountOwed: owed });
      });
    }

    // Create expense and splits in a transaction
    const expense = await prisma.$transaction(async (tx) => {
      const exp = await tx.expense.create({
        data: {
          groupId,
          description,
          amount,
          category: finalCategory,
          splitType: finalSplitType,
          paidById: finalPaidById
        }
      });

      await tx.expenseSplit.createMany({
        data: finalSplits.map(split => ({
          expenseId: exp.id,
          userId: split.userId,
          amountOwed: split.amountOwed
        }))
      });

      return exp;
    });

    notifyGroup(groupId, 'group_updated', { groupId });
    broadcastGroupBalances(groupId, currentUserId);

    res.status(201).json(expense);
  } catch (error) {
    console.error('Error adding expense:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/groups/:groupId/expenses/:expenseId - Delete an expense
// checkGroupMembership confirms the requester belongs to this group.
// NOTE: right now ANY member of the group can delete ANY expense, not just
// the one who created it. That may be intentional (shared responsibility for
// group finances) — worth deciding deliberately rather than by default. If
// you want to restrict deletion to the expense's creator, add a check like
// `if (expense.paidById !== currentUserId) return res.status(403)...`
// after fetching the expense below.
router.delete('/:groupId/expenses/:expenseId', requireAuth, checkGroupMembership, async (req, res) => {
  try {
    const { groupId, expenseId } = req.params;

    const expense = await prisma.expense.findFirst({
      where: { id: expenseId, groupId }
    });

    if (!expense) {
      return res.status(404).json({ error: 'Expense not found in this group.' });
    }

    // Delete expense (cascades splits via DB foreign key)
    await prisma.expense.delete({ where: { id: expenseId } });

    notifyGroup(groupId, 'group_updated', { groupId });
    broadcastGroupBalances(groupId, currentUserId);

    res.json({ message: 'Expense deleted successfully.' });
  } catch (error) {
    console.error('Error deleting expense:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/groups/:groupId/settle - Record a settlement
// checkGroupMembership confirms the requester is a group member. We still
// need a separate check that the OTHER participants (payer + recipient) are
// also members — that's specific to this route, not something the generic
// middleware covers.
router.post('/:groupId/settle', requireAuth, checkGroupMembership, async (req, res) => {
  try {
    const { groupId } = req.params;
    const { fromUserId, toUserId, amount } = req.body;
    const currentUserId = req.user.id;

    if (!toUserId || !amount || amount <= 0) {
      return res.status(400).json({ error: 'Please provide toUserId and a positive amount.' });
    }

    const finalFromUserId = fromUserId || currentUserId;

    if (finalFromUserId === toUserId) {
      return res.status(400).json({ error: 'Cannot record a settlement to yourself.' });
    }

    // Verify the other participant(s) are also members of this group
    const otherParticipants = [...new Set([finalFromUserId, toUserId])];
    const memberships = await prisma.groupMember.findMany({
      where: {
        groupId,
        userId: { in: otherParticipants }
      }
    });

    if (memberships.length !== otherParticipants.length) {
      return res.status(403).json({ error: 'All participants must be members of the group.' });
    }

    const settlement = await prisma.settlement.create({
      data: {
        groupId,
        fromUserId: finalFromUserId,
        toUserId,
        amount,
        status: 'PENDING'
      }
    });

    notifyGroup(groupId, 'group_updated', { groupId });
    broadcastGroupBalances(groupId, currentUserId);

    res.status(201).json(settlement);
  } catch (error) {
    console.error('Error recording settlement:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PATCH /api/groups/:groupId/settle/:settlementId - Mark settlement as SETTLED
// checkGroupMembership added as a first line of defense; the specific
// fromUser/toUser check below is what actually determines whether THIS user
// can act on THIS settlement.
router.patch('/:groupId/settle/:settlementId', requireAuth, checkGroupMembership, async (req, res) => {
  try {
    const { groupId, settlementId } = req.params;
    const currentUserId = req.user.id;

    const settlement = await prisma.settlement.findFirst({
      where: { id: settlementId, groupId }
    });

    if (!settlement) {
      return res.status(404).json({ error: 'Settlement not found.' });
    }

    // Only the recipient (toUser) or payer (fromUser) can mark as settled
    if (settlement.fromUserId !== currentUserId && settlement.toUserId !== currentUserId) {
      return res.status(403).json({ error: 'You are not part of this settlement.' });
    }

    const updated = await prisma.settlement.update({
      where: { id: settlementId },
      data: {
        status: 'SETTLED',
        settledAt: new Date()
      }
    });

    notifyGroup(groupId, 'group_updated', { groupId });
    broadcastGroupBalances(groupId, currentUserId);

    res.json(updated);
  } catch (error) {
    console.error('Error updating settlement:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;