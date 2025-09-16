import express from 'express';
import { getStatistics, getDetailedStatistics } from '../controllers/statistics.controller.js';
import { authenticateToken } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';

const router = express.Router();

// Route pour récupérer les statistiques générales (admin seulement)
router.get('/', authenticateToken, requireRole(['admin']), getStatistics);

// Route pour récupérer les statistiques détaillées avec filtres (admin seulement)
router.get('/detailed', authenticateToken, requireRole(['admin']), getDetailedStatistics);

export default router;
