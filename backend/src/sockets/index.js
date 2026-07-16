let ioInstance = null;

function initSocket(io) {
  ioInstance = io;

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // Join a group room
    socket.on('join_group', (groupId) => {
      socket.join(`group_${groupId}`);
      console.log(`Socket ${socket.id} joined group room group_${groupId}`);
    });

    // Leave a group room
    socket.on('leave_group', (groupId) => {
      socket.leave(`group_${groupId}`);
      console.log(`Socket ${socket.id} left group room group_${groupId}`);
    });

    // Join a user room for direct notifications
    socket.on('join_user', (userId) => {
      socket.join(`user_${userId}`);
      console.log(`Socket ${socket.id} joined user room user_${userId}`);
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });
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
  notifyUser
};
