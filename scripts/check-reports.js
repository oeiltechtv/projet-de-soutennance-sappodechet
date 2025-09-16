import mongoose from 'mongoose';
import Report from '../src/models/Report.js';
import dotenv from 'dotenv';

dotenv.config();

async function checkReports() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connecté à MongoDB');

    // Lister tous les signalements avec leurs quartiers
    const reports = await Report.find({}).select('lieu quartier statut createdAt');

    console.log(`📋 Total signalements: ${reports.length}`);
    reports.forEach(report => {
      console.log(`- Lieu: "${report.lieu}" | Quartier: "${report.quartier || 'VIDE'}" | Statut: ${report.statut}`);
    });

    // Grouper par quartier
    const quarterStats = await Report.aggregate([
      { $match: { quartier: { $exists: true, $ne: null, $ne: '' } } },
      {
        $group: {
          _id: '$quartier',
          count: { $sum: 1 },
          resolved: {
            $sum: {
              $cond: [{ $eq: ['$statut', 'resolu'] }, 1, 0]
            }
          }
        }
      },
      { $sort: { count: -1 } }
    ]);

    console.log('\n📊 Statistiques par quartier:');
    quarterStats.forEach(stat => {
      console.log(`- ${stat._id}: ${stat.count} signalements (${stat.resolved} résolus)`);
    });

  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB');
  }
}

checkReports();