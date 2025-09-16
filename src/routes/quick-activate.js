import { Router } from 'express';
import Utilisateur from '../models/User.js';

const router = Router();

// Route simple pour activer un compte
router.post('/activate/:email', async (req, res) => {
  try {
    const { email } = req.params;
    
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
      message: `Compte ${email} activé avec succès`,
      user: {
        email: user.email,
        nomComplet: user.nomComplet,
        isVerified: user.isVerified
      }
    });
  } catch (error) {
    console.error('Erreur activation:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

export default router;