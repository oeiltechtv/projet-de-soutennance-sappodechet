import { useState, useEffect, useCallback } from 'react';
import { useAuth } from "../context/AuthContext";
import socketService from '../services/socketService';
import api from '../api/client';

interface Notification {
  _id: string;
  type: 'nouveau_signalement' | 'statut_change' | 'points_earned';
  title: string;
  message: string;
  data: any;
  read: boolean;
  createdAt: string;
}

export const useNotifications = () => {
  const { user, token, isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // Charger les notifications depuis l'API
  const loadNotifications = useCallback(async () => {
    if (!token) return;
    
    setLoading(true);
    try {
      const response = await api.get('/api/notifications');
      setNotifications(response.data.data);
      setUnreadCount(response.data.unreadCount);
    } catch (error) {
      console.error('Erreur chargement notifications:', error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  // Marquer une notification comme lue
  const markAsRead = useCallback(async (notificationId: string) => {
    if (!notificationId) {
      console.error('ID de notification manquant');
      return;
    }
    try {
      await api.put(`/api/notifications/${notificationId}/read`);
      setNotifications(prev => 
        prev.map(n => n._id === notificationId ? { ...n, read: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Erreur marquage notification:', error);
    }
  }, []);

  // Marquer toutes les notifications comme lues
  const markAllAsRead = useCallback(async () => {
    try {
      await api.put('/api/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Erreur marquage toutes notifications:', error);
    }
  }, []);

  // Supprimer une notification
  const deleteNotification = useCallback(async (notificationId: string) => {
    if (!notificationId) {
      console.error('ID de notification manquant');
      return;
    }
    try {
      await api.delete(`/api/notifications/${notificationId}`);
      setNotifications(prev => prev.filter(n => n._id !== notificationId));
      const notification = notifications.find(n => n._id === notificationId);
      if (notification && !notification.read) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error: any) {
      console.error('Erreur suppression notification:', error);
      if (error.response?.status === 401) {
        console.log('🔒 Token expiré lors de la suppression de notification');
        // L'intercepteur Axios gèrera la déconnexion automatique
      }
    }
  }, [notifications]);

  // Initialiser Socket.IO quand l'utilisateur est connecté
  useEffect(() => {
    if (isAuthenticated && token && user) {
      console.log('🔌 Connexion Socket.IO avec token:', token.substring(0, 20) + '...');
      console.log('👤 Utilisateur connecté:', user);
      
      // Attendre un délai pour s'assurer que le token est valide
      const connectTimer = setTimeout(() => {
        socketService.connect(token);
        
        // Écouter les nouvelles notifications
        socketService.on('notification', (notification: Notification) => {
          console.log('🔔 Notification reçue:', notification);
          setNotifications(prev => [notification, ...prev]);
          setUnreadCount(prev => prev + 1);
          
          // Afficher une notification toast si disponible
          if ((window as any).showNotificationToast) {
            (window as any).showNotificationToast(notification.title, notification.message);
          }
        });
        
        // Charger les notifications existantes
        loadNotifications();
      }, 1000);
      
      return () => {
        clearTimeout(connectTimer);
        socketService.disconnect();
      };
    } else {
      console.log('❌ Pas de connexion Socket.IO - Auth:', isAuthenticated, 'Token:', !!token, 'User:', !!user);
      socketService.disconnect();
    }
  }, [isAuthenticated, token, user, loadNotifications]);

  return {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    loadNotifications
  };
};
