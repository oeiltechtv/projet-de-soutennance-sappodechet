import { Router } from 'express';
import { body } from 'express-validator';
import { authenticate } from '../middleware/auth.js';
import { upload } from '../utils/uploader.js';
import { 
  login, 
  me, 
  register, 
  updateProfile, 
  verifyEmail, 
  resendVerification, 
  forgotPassword, 
  resetPassword,
  changePasswordDirect 
} from '../controllers/auth.controller.js';

const router = Router();

router.post('/inscription', upload.single('photoProfil'), [
  body('nomComplet').isString().notEmpty(), 
  body('email').isEmail(), 
  body('password').isLength({ min: 6 }),
  body('telephone')
    .optional({ nullable: true })
    .matches(/^\+224\d{9}$/)
    .withMessage('Téléphone doit être +224 suivi de 9 chiffres'),
  body('adresse').optional({ nullable: true }).isString()
], register);

router.post('/connexion', [body('email').isEmail(), body('password').isString()], login);

// Routes de vérification email
router.get('/verify/:token', verifyEmail);
router.post('/resend-verification', [body('email').isEmail()], resendVerification);

// Routes de réinitialisation mot de passe
router.post('/forgot-password', [body('email').isEmail()], forgotPassword);
router.post('/reset-password/:token', [
  body('password').isLength({ min: 6 }).withMessage('Le mot de passe doit contenir au moins 6 caractères')
], resetPassword);
router.post('/change-password-direct', [
  body('email').isEmail(),
  body('password').isLength({ min: 6 }).withMessage('Le mot de passe doit contenir au moins 6 caractères')
], changePasswordDirect);

router.get('/moi', authenticate, me);
router.put(
  '/moi',
  authenticate,
  [
    body('telephone')
      .optional({ nullable: true })
      .matches(/^\+224\d{9}$/)
      .withMessage('Téléphone doit être +224 suivi de 9 chiffres'),
  ],
  updateProfile
);

export default router;

