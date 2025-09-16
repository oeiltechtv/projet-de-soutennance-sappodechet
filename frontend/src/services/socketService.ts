import { io, Socket } from 'socket.io-client';

interface Notification {
  type: 'nouveau_signalement' | 'statut_change' | 'points_earned';
  title: string;
  message: string;
  data: any;
  timestamp: Date;
}

class SocketService {
  private socket: Socket | null = null;
  private listeners: Map<string, Function[]> = new Map();

  connect(token: string) {
    if (this.socket?.connected) {
      return;
    }

    console.log('🔌 Connexion Socket.IO avec token:', token ? token.substring(0, 50) + '...' : 'AUCUN');

    this.socket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000', {
      auth: {
        token
      },
      transports: ['websocket', 'polling'],
      timeout: 20000,
      forceNew: true
    });

    this.socket.on('connect', () => {
      console.log('🔌 Connecté au serveur Socket.IO');
      this.socket?.emit('join_user_room');
    });

    this.socket.on('disconnect', () => {
      console.log('🔌 Déconnecté du serveur Socket.IO');
    });

    this.socket.on('connect_error', (error) => {
      console.error('❌ Erreur connexion Socket.IO:', error);
    });

    // Écouter les notifications
    this.socket.on('new_notification', (notification: Notification) => {
      console.log('🔔 Nouvelle notification:', notification);
      this.emit('notification', notification);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.listeners.clear();
  }

  // Système d'événements personnalisé
  on(event: string, callback: Function) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)?.push(callback);
  }

  off(event: string, callback?: Function) {
    if (!callback) {
      this.listeners.delete(event);
      return;
    }
    
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  private emit(event: string, data: any) {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach(callback => callback(data));
    }
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }
}

// Instance singleton
const socketService = new SocketService();
export default socketService;
