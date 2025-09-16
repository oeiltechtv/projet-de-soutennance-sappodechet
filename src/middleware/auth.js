import jwt from 'jsonwebtoken';
import Utilisateur from '../models/User.js';

export async function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.substring(7) : null;
  if (!token) return res.status(401).json({ message: 'Token requis' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    console.log('🔍 Auth middleware - Token payload:', payload);
    
    // Utiliser payload.id au lieu de payload.sub pour la cohérence
    const userId = payload.id || payload.sub;
    console.log('👤 Auth middleware - Recherche utilisateur ID:', userId);
    
    const user = await Utilisateur.findById(userId);
    console.log('✅ Auth middleware - Utilisateur trouvé:', user ? user.nomComplet : 'AUCUN');
    
    if (!user || !user.actif) return res.status(401).json({ message: 'Utilisateur inactif' });
    req.user = { id: user._id.toString(), role: user.role };
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token invalide' });
  }
}

// Alias pour la compatibilité
export const authenticateToken = authenticate;

