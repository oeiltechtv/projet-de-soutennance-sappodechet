import express from 'express';
import { getUserRanking, getUserStats } from '../controllers/gamification.controller.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// GET /api/users/ranking - Récupérer le classement des utilisateurs
router.get('/ranking', getUserRanking);

// GET /api/users/stats - Récupérer les statistiques de l'utilisateur connecté
router.get('/stats', authenticateToken, getUserStats);

export default router;
