import { Router } from 'express';
import { body } from 'express-validator';
import { authenticate } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/roles.js';
import { createAgent, deleteUser, getUser, listUsers, toggleActive, updateUser, changeUserRole, getRanking } from '../controllers/users.controller.js';

const router = Router();

router.use(authenticate);

router.get('/', authorizeRoles('admin'), listUsers);
router.get('/ranking', getRanking);
router.get('/:id', authorizeRoles('admin', 'agent'), getUser);
router.post('/', authorizeRoles('admin'), [body('nomComplet').notEmpty(), body('email').isEmail(), body('password').isLength({ min: 6 })], createAgent);
router.put(
  '/:id',
  authorizeRoles('admin'),
  [
    body('telephone')
      .optional({ nullable: true })
      .matches(/^\+224\d{9}$/)
      .withMessage('Téléphone doit être +224 suivi de 9 chiffres'),
  ],
  updateUser
);
router.patch('/:id/role', authorizeRoles('admin'), [
  body('role').isIn(['citoyen', 'agent', 'admin']).withMessage('Rôle doit être: citoyen, agent ou admin')
], changeUserRole);
router.patch('/:id/bascule', authorizeRoles('admin'), toggleActive);
router.delete('/:id', authorizeRoles('admin'), deleteUser);

export default router;
