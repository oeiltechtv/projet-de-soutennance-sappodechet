import User from '../models/User.js';
import Report from '../models/Report.js';

// Ajouter des points à un utilisateur
export const addPoints = async (userId, points, reason) => {
  try {
    const user = await User.findByIdAndUpdate(
      userId,
      { $inc: { points: points } },
      { new: true }
    );
    
    console.log(`✨ Points ajoutés: ${points} à ${user?.nomComplet} (${reason})`);
    return user;
  } catch (error) {
    console.error('Erreur ajout points:', error);
    throw error;
  }
};

// Récupérer le classement des utilisateurs
export const getUserRanking = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    // Top utilisateurs par points
    const topUsers = await User.find({ role: 'citoyen' })
      .select('nomComplet points quartier createdAt')
      .sort({ points: -1 })
      .limit(parseInt(limit));

    // Statistiques globales
    const totalUsers = await User.countDocuments({ role: 'citoyen' });
    const totalPoints = await User.aggregate([
      { $match: { role: 'citoyen' } },
      { $group: { _id: null, total: { $sum: '$points' } } }
    ]);

    // Classement des quartiers
    const quarterRanking = await User.aggregate([
      { $match: { role: 'citoyen', quartier: { $exists: true, $ne: '' } } },
      { 
        $group: { 
          _id: '$quartier',
          totalPoints: { $sum: '$points' },
          userCount: { $sum: 1 },
          avgPoints: { $avg: '$points' }
        }
      },
      { $sort: { totalPoints: -1 } },
      { $limit: 10 }
    ]);

    // Statistiques des signalements par quartier
    const quarterStats = await Report.aggregate([
      { $match: { quartier: { $exists: true, $ne: '' } } },
      {
        $group: {
          _id: '$quartier',
          totalReports: { $sum: 1 },
          resolvedReports: {
            $sum: { $cond: [{ $eq: ['$statut', 'resolu'] }, 1, 0] }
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
      { $sort: { resolutionRate: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      success: true,
      data: {
        topUsers: topUsers.map((user, index) => ({
          ...user.toObject(),
          rank: index + 1,
          badge: index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : null
        })),
        quarterRanking: quarterRanking.map((quarter, index) => ({
          ...quarter,
          rank: index + 1,
          badge: index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : null
        })),
        quarterStats,
        stats: {
          totalUsers,
          totalPoints: totalPoints[0]?.total || 0,
          avgPointsPerUser: totalUsers > 0 ? (totalPoints[0]?.total || 0) / totalUsers : 0
        }
      }
    });
  } catch (error) {
    console.error('Erreur récupération classement:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du classement'
    });
  }
};

// Récupérer les statistiques d'un utilisateur
export const getUserStats = async (req, res) => {
  try {
    const userId = req.user.id;

    // Informations utilisateur
    const user = await User.findById(userId).select('nomComplet points quartier');
    
    // Position dans le classement
    const userRank = await User.countDocuments({
      role: 'citoyen',
      points: { $gt: user.points }
    }) + 1;

    // Statistiques des signalements
    const reportStats = await Report.aggregate([
      { $match: { userId: userId } },
      {
        $group: {
          _id: null,
          totalReports: { $sum: 1 },
          resolvedReports: {
            $sum: { $cond: [{ $eq: ['$statut', 'resolu'] }, 1, 0] }
          },
          pendingReports: {
            $sum: { $cond: [{ $eq: ['$statut', 'en_attente'] }, 1, 0] }
          },
          inProgressReports: {
            $sum: { $cond: [{ $eq: ['$statut', 'en_cours'] }, 1, 0] }
          }
        }
      }
    ]);

    const stats = reportStats[0] || {
      totalReports: 0,
      resolvedReports: 0,
      pendingReports: 0,
      inProgressReports: 0
    };

    res.json({
      success: true,
      data: {
        user: {
          ...user.toObject(),
          rank: userRank,
          badge: userRank === 1 ? '🥇' : userRank === 2 ? '🥈' : userRank === 3 ? '🥉' : null
        },
        stats: {
          ...stats,
          resolutionRate: stats.totalReports > 0 
            ? Math.round((stats.resolvedReports / stats.totalReports) * 100)
            : 0
        }
      }
    });
  } catch (error) {
    console.error('Erreur récupération stats utilisateur:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statistiques'
    });
  }
};
