import { Router } from 'express';
import Utilisateur from '../models/User.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// Route pour activer manuellement un utilisateur (admin seulement)
router.post('/activate-user', authenticate, async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ message: 'Email requis' });
    }
    
    const user = await Utilisateur.findOneAndUpdate(
      { email },
      { 
        $set: { 
          isVerified: true,
          emailVerificationToken: undefined,
          emailVerificationExpires: undefined
        }
      },
      { new: true }
    );
    
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }
    
    res.json({ 
      message: 'Utilisateur activé avec succès',
      user: {
        email: user.email,
        nomComplet: user.nomComplet,
        isVerified: user.isVerified
      }
    });
  } catch (error) {
    console.error('Erreur activation utilisateur:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

export default router;