import { io, Socket } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:5050';

class SocketService {
  private socket: Socket | null = null;

  connect() {
    if (this.socket?.connected) return;

    this.socket = io(SOCKET_URL, {
      autoConnect: true,
      reconnection: true,
    });

    this.socket.on('connect', () => {
      console.log('Connected to real-time socket server');
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from real-time socket server');
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  joinGroup(groupId: string) {
    this.connect();
    this.socket?.emit('join_group', groupId);
  }

  leaveGroup(groupId: string) {
    this.socket?.emit('leave_group', groupId);
  }

  joinUser(userId: string) {
    this.connect();
    this.socket?.emit('join_user', userId);
  }

  on(event: string, callback: (data: any) => void) {
    this.connect();
    this.socket?.on(event, callback);
  }

  off(event: string, callback?: (data: any) => void) {
    if (this.socket) {
      this.socket.off(event, callback);
    }
  }
}

export const socketService = new SocketService();
export default socketService;
