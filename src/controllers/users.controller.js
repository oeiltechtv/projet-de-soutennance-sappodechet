import { validationResult } from 'express-validator';
import bcrypt from 'bcryptjs';
import Utilisateur from '../models/User.js';
import Report from '../models/Report.js';

export async function listUsers(req, res) {
  const { role, q, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (q) filter.$or = [
    { nomComplet: { $regex: q, $options: 'i' } },
    { email: { $regex: q, $options: 'i' } },
  ];
  const users = await Utilisateur.find(filter)
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .sort({ createdAt: -1 });
  const total = await Utilisateur.countDocuments(filter);
  res.json({ data: users, total });
}

export async function getUser(req, res) {
  const user = await Utilisateur.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' });
  res.json({ user });
}

export async function createAgent(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { nomComplet, email, password, role = 'agent' } = req.body;
  const exists = await Utilisateur.findOne({ email });
  if (exists) return res.status(409).json({ message: 'Email déjà utilisé' });
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await Utilisateur.create({ nomComplet, email, passwordHash, role });
  res.status(201).json({ user });
}

export async function updateUser(req, res) {
  const { nomComplet, telephone, adresse, role, actif } = req.body;
  
  // Validation du rôle si fourni
  if (role && !['citoyen', 'agent', 'admin'].includes(role)) {
    return res.status(400).json({ message: 'Rôle invalide. Doit être: citoyen, agent ou admin' });
  }
  
  const user = await Utilisateur.findByIdAndUpdate(
    req.params.id,
    { $set: { nomComplet, telephone, adresse, role, actif } },
    { new: true }
  );
  if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' });
  res.json({ user });
}

export async function changeUserRole(req, res) {
  const { role } = req.body;
  const { id } = req.params;
  
  // Validation du rôle
  if (!role || !['citoyen', 'agent', 'admin'].includes(role)) {
    return res.status(400).json({ message: 'Rôle invalide. Doit être: citoyen, agent ou admin' });
  }
  
  // Empêcher un admin de changer son propre rôle
  if (id === req.user.id && req.user.role === 'admin') {
    return res.status(400).json({ message: 'Vous ne pouvez pas modifier votre propre rôle' });
  }
  
  const user = await Utilisateur.findByIdAndUpdate(
    id,
    { $set: { role } },
    { new: true }
  );
  
  if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' });
  res.json({ user, message: `Rôle modifié avec succès vers ${role}` });
}

export async function toggleActive(req, res) {
  const user = await Utilisateur.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' });
  user.actif = !user.actif;
  await user.save();
  res.json({ user });
}

export async function deleteUser(req, res) {
  const { id } = req.params;
  
  // Empêcher la suppression de l'utilisateur connecté
  if (id === req.user.id) {
    return res.status(400).json({ message: 'Vous ne pouvez pas supprimer votre propre compte' });
  }
  
  const user = await Utilisateur.findById(id);
  if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' });
  
  await Utilisateur.findByIdAndDelete(id);
  res.json({ success: true });
}

export async function getRanking(req, res) {
  try {
    console.log('🔍 Début getRanking');
    
    // Vérifier combien d'utilisateurs ont un quartier
    const usersWithQuarter = await Utilisateur.countDocuments({ 
      quartier: { $exists: true, $ne: null, $ne: '' } 
    });
    console.log('👥 Utilisateurs avec quartier:', usersWithQuarter);
    
    // Top utilisateurs par points
    const topUsers = await Utilisateur.find({ points: { $gt: 0 } })
      .sort({ points: -1 })
      .limit(50)
      .select('nomComplet points quartier createdAt')
      .lean();
    console.log('🏆 Top users trouvés:', topUsers.length);

    // Ajouter le rang et badge
    const topUsersWithRank = topUsers.map((user, index) => ({
      ...user,
      rank: index + 1,
      badge: index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : ''
    }));

    // Vérifier les données des utilisateurs avec quartier
    const usersWithQuarterData = await Utilisateur.find({ 
      quartier: { $exists: true, $ne: null, $ne: '' } 
    }).select('nomComplet quartier points').lean();
    console.log('👥 Utilisateurs avec quartier:', usersWithQuarterData);
    
    // Classement des quartiers basé sur les signalements
    const quarterRanking = await Report.aggregate([
      { $match: { quartier: { $exists: true, $ne: null, $ne: '' } } },
      {
        $group: {
          _id: '$quartier',
          totalReports: { $sum: 1 },
          totalPoints: { $sum: 10 } // 10 points par signalement
        }
      },
      {
        $addFields: {
          userCount: '$totalReports', // Approximation: 1 utilisateur par signalement
          avgPoints: { $divide: ['$totalPoints', '$totalReports'] }
        }
      },
      { $sort: { totalPoints: -1 } },
      { $limit: 20 }
    ]);
    
    // Ajouter les rangs et badges
    const quarterRankingWithRank = quarterRanking.map((quarter, index) => ({
      ...quarter,
      rank: index + 1,
      badge: index === 0 ? '🏆' : index === 1 ? '🥈' : index === 2 ? '🥉' : ''
    }));
    
    console.log('🏘️ Quartiers des signalements:', quarterRankingWithRank.length, quarterRankingWithRank);

    // Statistiques des quartiers (taux de résolution)
    const quarterStats = await Report.aggregate([
      { $match: { quartier: { $exists: true, $ne: null, $ne: '' } } },
      {
        $group: {
          _id: '$quartier',
          totalReports: { $sum: 1 },
          resolvedReports: {
            $sum: {
              $cond: [{ $eq: ['$statut', 'resolu'] }, 1, 0]
            }
          }
        }
      },
      {
        $addFields: {
          resolutionRate: {
            $multiply: [
              { $divide: ['$resolvedReports', '$totalReports'] },
              100
            ]
          }
        }
      },
      { $sort: { resolutionRate: -1 } }
    ]);

    // Statistiques globales
    const totalUsers = await Utilisateur.countDocuments();
    const totalPoints = await Utilisateur.aggregate([
      { $group: { _id: null, total: { $sum: '$points' } } }
    ]);
    const avgPointsPerUser = totalPoints[0]?.total / totalUsers || 0;

    const stats = {
      totalUsers,
      totalPoints: totalPoints[0]?.total || 0,
      avgPointsPerUser
    };

    res.json({
      data: {
        topUsers: topUsersWithRank,
        quarterRanking: quarterRankingWithRank,
        quarterStats,
        stats
      }
    });
  } catch (error) {
    console.error('Erreur getRanking:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}
