import express from 'express';
import { 
  getUserNotifications, 
  markAsRead, 
  markAllAsRead, 
  deleteNotification 
} from '../controllers/notifications.controller.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Toutes les routes nécessitent une authentification
router.use(authenticateToken);

// GET /api/notifications - Récupérer les notifications de l'utilisateur
router.get('/', getUserNotifications);

// PUT /api/notifications/:id/read - Marquer une notification comme lue
router.put('/:id/read', markAsRead);

// PUT /api/notifications/read-all - Marquer toutes les notifications comme lues
router.put('/read-all', markAllAsRead);

// DELETE /api/notifications/:id - Supprimer une notification
router.delete('/:id', deleteNotification);

export default router;
