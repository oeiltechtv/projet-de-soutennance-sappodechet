import { Router } from 'express';
import { body } from 'express-validator';
import { authenticate } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/roles.js';
import { upload } from '../utils/uploader.js';
import {
  createReport,
  deleteMyReport,
  deleteReport,
  listAllReports,
  listMyReports,
  setStatus,
  updateMyReport,
} from '../controllers/reports.controller.js';

const router = Router();

router.use(authenticate);

// Citizens
router.post('/', upload.single('photo'), [body('lieu').notEmpty(), body('quartier').notEmpty()], createReport);
router.get('/moi', listMyReports);
router.put('/moi/:id', updateMyReport);
router.delete('/moi/:id', deleteMyReport);

// Agents/Admin
router.get('/', authorizeRoles('agent', 'admin'), listAllReports);
router.patch('/:id/statut', authorizeRoles('agent', 'admin'), upload.single('photo'), setStatus);
router.delete('/:id', authorizeRoles('admin'), deleteReport);

export default router;

