import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import Utilisateur from '../models/User.js';
import { createNotification } from '../controllers/notifications.controller.js';

class SocketManager {
  constructor() {
    this.io = null;
    this.connectedUsers = new Map(); // userId -> socketId
  }

  initialize(server) {
    this.io = new Server(server, {
      cors: {
        origin: process.env.FRONTEND_URL || "http://localhost:3000",
        methods: ["GET", "POST"],
        credentials: true
      }
    });

    // Middleware d'authentification
    this.io.use(async (socket, next) => {
      try {
        const token = socket.handshake.auth.token;
        console.log('🔍 Socket auth - Token reçu:', token ? 'OUI' : 'NON');
        
        if (!token) {
          console.log('❌ Socket auth - Token manquant');
          return next(new Error('Token manquant'));
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log('🔍 Socket auth - Token décodé:', { id: decoded.id, sub: decoded.sub, role: decoded.role });
        
        // Utiliser l'ID du payload (cohérent avec middleware auth)
        const userId = decoded.id || decoded.sub;
        console.log('🔍 Socket auth - Recherche utilisateur avec ID:', userId);
        
        const user = await Utilisateur.findById(userId);
        console.log('👤 Socket auth - Utilisateur trouvé:', user ? `${user.nomComplet} (${user.role})` : 'AUCUN');
        
        if (!user || !user.actif) {
          console.log('❌ Socket auth - Utilisateur non trouvé ou inactif pour ID:', userId);
          return next(new Error('Utilisateur non trouvé'));
        }

        socket.userId = user._id.toString();
        socket.userRole = user.role;
        socket.userName = user.nomComplet;
        
        console.log('✅ Socket auth - Authentification réussie pour:', user.nomComplet);
        next();
      } catch (error) {
        console.error('❌ Socket auth - Erreur JWT:', error.message);
        console.error('❌ Socket auth - Stack:', error.stack);
        next(new Error('Token invalide: ' + error.message));
      }
    });

    this.io.on('connection', (socket) => {
      console.log(`🔌 Utilisateur connecté: ${socket.userName} (${socket.userRole})`);
      
      // Enregistrer la connexion
      this.connectedUsers.set(socket.userId, socket.id);
      
      // Rejoindre les rooms selon le rôle
      if (socket.userRole === 'admin') {
        socket.join('admins');
      } else if (socket.userRole === 'agent') {
        socket.join('agents');
      } else {
        socket.join('citoyens');
      }

      // Événements personnalisés
      socket.on('join_user_room', () => {
        socket.join(`user_${socket.userId}`);
      });

      socket.on('disconnect', () => {
        console.log(`🔌 Utilisateur déconnecté: ${socket.userName}`);
        this.connectedUsers.delete(socket.userId);
      });
    });

    console.log('🚀 Socket.IO initialisé');
  }

  // Notifier les admins et agents d'un nouveau signalement
  async notifyAdminsNewReport(reportData) {
    if (!this.io) return;

    console.log('🔔 Notification nouveau signalement:', reportData.lieu);

    const notification = {
      type: 'nouveau_signalement',
      title: 'Nouveau signalement',
      message: `Nouveau signalement à ${reportData.lieu}, ${reportData.quartier}`,
      data: {
        signalementId: reportData._id,
        lieu: reportData.lieu,
        quartier: reportData.quartier,
        typeDechet: reportData.typeDechet
      },
      timestamp: new Date()
    };

    // Envoyer aux admins ET agents connectés
    this.io.to('admins').emit('new_notification', notification);
    this.io.to('agents').emit('new_notification', notification);
    
    console.log('📡 Notification envoyée aux rooms: admins, agents');

    // Créer les notifications en base pour tous les admins ET agents
    try {
      const adminsAndAgents = await Utilisateur.find({ 
        role: { $in: ['admin', 'agent'] } 
      });
      
      console.log(`👥 Création notifications pour ${adminsAndAgents.length} admins/agents`);
      
      for (const user of adminsAndAgents) {
        await createNotification(
          user._id,
          'nouveau_signalement',
          notification.title,
          notification.message,
          notification.data
        );
      }
      
      console.log('✅ Notifications créées en base de données');
    } catch (error) {
      console.error('❌ Erreur création notifications admins/agents:', error);
    }
  }

  // Notifier un utilisateur du changement de statut
  async notifyUserStatusChange(userId, reportData, oldStatus, newStatus) {
    if (!this.io) return;

    const statusMessages = {
      'en_attente': 'en attente',
      'en_cours': 'en cours de traitement',
      'resolu': 'résolu'
    };

    const notification = {
      type: 'statut_change',
      title: 'Statut mis à jour',
      message: `Votre signalement à ${reportData.lieu} est maintenant ${statusMessages[newStatus]}`,
      data: {
        signalementId: reportData._id,
        oldStatus,
        newStatus,
        lieu: reportData.lieu,
        quartier: reportData.quartier
      },
      timestamp: new Date()
    };

    // Envoyer à l'utilisateur s'il est connecté
    this.io.to(`user_${userId}`).emit('new_notification', notification);

    // Créer la notification en base
    try {
      await createNotification(
        userId,
        'statut_change',
        notification.title,
        notification.message,
        notification.data
      );
    } catch (error) {
      console.error('Erreur création notification utilisateur:', error);
    }
  }

  // Notifier un utilisateur des points gagnés
  async notifyUserPointsEarned(userId, points, reason) {
    if (!this.io) return;

    const notification = {
      type: 'points_earned',
      title: 'Points gagnés !',
      message: `Vous avez gagné ${points} points pour ${reason}`,
      data: {
        points,
        reason
      },
      timestamp: new Date()
    };

    // Envoyer à l'utilisateur s'il est connecté
    this.io.to(`user_${userId}`).emit('new_notification', notification);

    // Créer la notification en base
    try {
      await createNotification(
        userId,
        'points_earned',
        notification.title,
        notification.message,
        notification.data
      );
    } catch (error) {
      console.error('Erreur création notification points:', error);
    }
  }

  // Diffuser une notification générale
  broadcastNotification(room, notification) {
    if (!this.io) return;
    this.io.to(room).emit('new_notification', notification);
  }

  // Obtenir les utilisateurs connectés
  getConnectedUsers() {
    return Array.from(this.connectedUsers.keys());
  }

  // Vérifier si un utilisateur est connecté
  isUserConnected(userId) {
    return this.connectedUsers.has(userId);
  }
}

// Instance singleton
const socketManager = new SocketManager();
export default socketManager;
