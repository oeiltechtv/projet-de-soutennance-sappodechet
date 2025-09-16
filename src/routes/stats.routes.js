import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/roles.js';
import { getStats } from '../controllers/stats.controller.js';

const router = Router();

router.get('/', authenticate, authorizeRoles('admin'), getStats);

export default router;

