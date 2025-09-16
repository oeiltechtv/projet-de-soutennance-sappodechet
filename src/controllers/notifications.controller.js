import Notification from '../models/Notification.js';
import Utilisateur from '../models/User.js';

// Créer une notification
export const createNotification = async (userId, type, title, message, data = {}) => {
  try {
    const notification = new Notification({
      userId,
      type,
      title,
      message,
      data
    });
    
    await notification.save();
    return notification;
  } catch (error) {
    console.error('Erreur création notification:', error);
    throw error;
  }
};

// Récupérer les notifications d'un utilisateur
export const getUserNotifications = async (req, res) => {
  try {
    console.log('🔍 Récupération notifications - req.user:', req.user);
    
    if (!req.user || !req.user.id) {
      console.log('❌ Pas d\'utilisateur dans req.user');
      return res.status(401).json({
        success: false,
        message: 'Utilisateur non authentifié'
      });
    }

    const { page = 1, limit = 20 } = req.query;
    const userId = req.user.id;

    console.log('🔍 Recherche notifications pour userId:', userId);

    // Récupérer directement les notifications sans vérifier l'utilisateur
    const notifications = await Notification.find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    console.log('📋 Notifications trouvées:', notifications.length);

    const unreadCount = await Notification.countDocuments({ 
      userId, 
      read: false 
    });

    console.log('🔔 Notifications non lues:', unreadCount);

    const total = await Notification.countDocuments({ userId });

    res.json({
      success: true,
      data: notifications,
      unreadCount,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total
      }
    });
  } catch (error) {
    console.error('❌ Erreur récupération notifications:', error);
    console.error('Stack trace:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des notifications',
      error: error.message
    });
  }
};

// Marquer une notification comme lue
export const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    await Notification.findOneAndUpdate(
      { _id: id, userId },
      { read: true }
    );

    res.json({
      success: true,
      message: 'Notification marquée comme lue'
    });
  } catch (error) {
    console.error('Erreur marquage notification:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors du marquage de la notification'
    });
  }
};

// Marquer toutes les notifications comme lues
export const markAllAsRead = async (req, res) => {
  try {
    const userId = req.user.id;

    await Notification.updateMany(
      { userId, read: false },
      { read: true }
    );

    res.json({
      success: true,
      message: 'Toutes les notifications marquées comme lues'
    });
  } catch (error) {
    console.error('Erreur marquage notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors du marquage des notifications'
    });
  }
};

// Supprimer une notification
export const deleteNotification = async (req, res) => {
  try {
    console.log('🗑️ Suppression notification - req.user:', req.user);
    console.log('🗑️ Suppression notification - params:', req.params);
    
    if (!req.user || !req.user.id) {
      console.log('❌ Pas d\'utilisateur dans req.user pour suppression');
      return res.status(401).json({
        success: false,
        message: 'Utilisateur non authentifié'
      });
    }
    
    const { id } = req.params;
    const userId = req.user.id;

    const result = await Notification.findOneAndDelete({ _id: id, userId });
    console.log('🗑️ Résultat suppression:', result ? 'Supprimée' : 'Non trouvée');

    res.json({
      success: true,
      message: 'Notification supprimée'
    });
  } catch (error) {
    console.error('Erreur suppression notification:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de la notification'
    });
  }
};
