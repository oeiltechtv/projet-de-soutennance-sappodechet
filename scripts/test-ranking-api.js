import mongoose from 'mongoose';
import Report from '../src/models/Report.js';
import dotenv from 'dotenv';

dotenv.config();

async function testRankingAPI() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connecté à MongoDB');

    // Test de l'agrégation directement
    const quarterRanking = await Report.aggregate([
      { $match: { quartier: { $exists: true, $ne: null, $ne: '' } } },
      {
        $group: {
          _id: '$quartier',
          totalReports: { $sum: 1 },
          userIds: { $addToSet: '$utilisateur' }
        }
      },
      {
        $addFields: {
          totalPoints: { $multiply: ['$totalReports', 10] },
          userCount: { $size: '$userIds' },
          avgPoints: {
            $cond: [
              { $gt: [{ $size: '$userIds' }, 0] },
              { $divide: [{ $multiply: ['$totalReports', 10] }, { $size: '$userIds' }] },
              0
            ]
          }
        }
      },
      { $sort: { totalPoints: -1, totalReports: -1 } },
      { $limit: 20 }
    ]);

    console.log('📊 Résultat de l\'agrégation:');
    console.log(JSON.stringify(quarterRanking, null, 2));

  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB');
  }
}

testRankingAPI();