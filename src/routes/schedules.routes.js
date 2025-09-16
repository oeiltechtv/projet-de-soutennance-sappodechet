import { Router } from 'express';
import { body } from 'express-validator';
import { authenticate } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/roles.js';
import { createSchedule, deleteSchedule, listSchedules, updateSchedule } from '../controllers/schedules.controller.js';

const router = Router();

router.get('/', listSchedules);

router.use(authenticate);
router.post('/', authorizeRoles('admin', 'agent'), [body('quartier').notEmpty(), body('date').isISO8601()], createSchedule);
router.put('/:id', authorizeRoles('admin', 'agent'), updateSchedule);
router.delete('/:id', authorizeRoles('admin'), deleteSchedule);

export default router;

