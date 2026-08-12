const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const jwt = require('jsonwebtoken');
const simplifyDebts = require('../utils/simplifyDebts');

const JWT_SECRET = process.env.JWT_SECRET;
let ioInstance = null;

function initSocket(io) {
  ioInstance = io;

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // JWT verification from auth object (InstantBalances uses this)
    const token = socket.handshake.auth?.token;
    if (token && JWT_SECRET) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET);
        socket.userId = decoded.id;
        socket.join(`user_${decoded.id}`);
        console.log(`Socket ${socket.id} automatically authenticated and joined user_${decoded.id}`);
      } catch (err) {
        console.error('Socket authentication failed:', err.message);
      }
    }

    // Join a group room (existing client method)
    socket.on('join_group', (groupId) => {
      socket.join(`group_${groupId}`);
      console.log(`Socket ${socket.id} joined group room group_${groupId}`);
    });

    // Join a group room (InstantBalances component method)
    socket.on('join:group', ({ groupId }) => {
      socket.join(`group_${groupId}`);
      console.log(`Socket ${socket.id} joined group room group_${groupId} via join:group`);
      
      // Immediately send current balances to the joining socket if authenticated
      if (socket.userId) {
        sendSingleSocketBalances(socket, groupId);
      }
    });

    // Leave a group room
    socket.on('leave_group', (groupId) => {
      socket.leave(`group_${groupId}`);
      console.log(`Socket ${socket.id} left group room group_${groupId}`);
    });

    // Join a user room for direct notifications (existing client method fallback)
    socket.on('join_user', (userId) => {
      socket.userId = userId;
      socket.join(`user_${userId}`);
      console.log(`Socket ${socket.id} manually joined user room user_${userId}`);
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });
}

// Fetch balances for a specific user and emit balance:updated to them
async function sendSingleSocketBalances(socket, groupId) {
  try {
    const userId = socket.userId;
    if (!userId) return;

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
          }
        },
        settlements: {
          include: {
            fromUser: { select: { id: true, name: true } },
            toUser:   { select: { id: true, name: true } }
          }
        }
      }
    });

    if (!group) return;

    // Check membership
    const isMember = group.members.some(m => m.userId === userId);
    if (!isMember) return;

    const flattenedMembers = group.members.map(m => m.user);
    const calculations = simplifyDebts(flattenedMembers, group.expenses, group.settlements);
    const { balances, payments } = calculations;

    const netBalance = balances[userId] || 0;

    // Map other members
    const membersPayload = flattenedMembers
      .filter(m => m.id !== userId)
      .map(m => {
        let amount = 0;
        const paymentOwedToMe = payments.find(p => p.from === m.id && p.to === userId);
        const paymentIOwe = payments.find(p => p.from === userId && p.to === m.id);
        
        if (paymentOwedToMe) {
          amount = paymentOwedToMe.amount;
        } else if (paymentIOwe) {
          amount = -paymentIOwe.amount;
        }

        const nameParts = m.name.split(' ');
        const initials = nameParts.length >= 2
          ? (nameParts[0][0] + nameParts[1][0]).toUpperCase()
          : m.name.slice(0, 2).toUpperCase();

        return {
          id: m.id,
          name: m.name,
          initials,
          amount
        };
      });

    socket.emit('balance:updated', {
      groupId,
      netBalance,
      members: membersPayload
    });
  } catch (error) {
    console.error('Error sending single socket balances:', error);
  }
}

// Calculate balances and emit to all users in the group room
async function broadcastGroupBalances(groupId, changedMemberId) {
  try {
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
          }
        },
        settlements: {
          include: {
            fromUser: { select: { id: true, name: true } },
            toUser:   { select: { id: true, name: true } }
          }
        }
      }
    });

    if (!group) return;

    const flattenedMembers = group.members.map(m => m.user);
    const calculations = simplifyDebts(flattenedMembers, group.expenses, group.settlements);
    const { balances, payments } = calculations;

    // Loop through each member and calculate their relative balances
    flattenedMembers.forEach((member) => {
      const userId = member.id;
      const netBalance = balances[userId] || 0;

      const membersPayload = flattenedMembers
        .filter(m => m.id !== userId)
        .map(m => {
          let amount = 0;
          const paymentOwedToMe = payments.find(p => p.from === m.id && p.to === userId);
          const paymentIOwe = payments.find(p => p.from === userId && p.to === m.id);
          
          if (paymentOwedToMe) {
            amount = paymentOwedToMe.amount;
          } else if (paymentIOwe) {
            amount = -paymentIOwe.amount;
          }

          const nameParts = m.name.split(' ');
          const initials = nameParts.length >= 2
            ? (nameParts[0][0] + nameParts[1][0]).toUpperCase()
            : m.name.slice(0, 2).toUpperCase();

          return {
            id: m.id,
            name: m.name,
            initials,
            amount
          };
        });

      if (ioInstance) {
        ioInstance.to(`user_${userId}`).emit('balance:updated', {
          groupId,
          netBalance,
          members: membersPayload,
          changedMemberId
        });
      }
    });
  } catch (error) {
    console.error('Error broadcasting group balances:', error);
  }
}

// Helpers to emit from REST controllers
function notifyGroup(groupId, eventName, data) {
  if (ioInstance) {
    ioInstance.to(`group_${groupId}`).emit(eventName, data);
    console.log(`Real-time notification [${eventName}] sent to group_${groupId}`);
  }
}

function notifyUser(userId, eventName, data) {
  if (ioInstance) {
    ioInstance.to(`user_${userId}`).emit(eventName, data);
    console.log(`Real-time notification [${eventName}] sent to user_${userId}`);
  }
}

module.exports = {
  initSocket,
  notifyGroup,
  notifyUser,
  broadcastGroupBalances
};
