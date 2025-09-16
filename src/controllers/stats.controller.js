import Signalement from '../models/Report.js';

export async function getStats(req, res) {
  const [total, byDistrict, byType, resolved, avgTime] = await Promise.all([
    Signalement.countDocuments({}),
    Signalement.aggregate([
      { $group: { _id: '$quartier', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Signalement.aggregate([
      { $group: { _id: '$typeDechet', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Signalement.countDocuments({ statut: 'resolu' }),
    Signalement.aggregate([
      { $match: { statut: 'resolu' } },
      {
        $project: {
          diff: { $subtract: ['$updatedAt', '$createdAt'] },
        },
      },
      { $group: { _id: null, avgMs: { $avg: '$diff' } } },
    ]),
  ]);

  const avgTreatmentMs = avgTime[0]?.avgMs || 0;
  res.json({
    totalReports: total,
    byDistrict,
    byType,
    resolutionRate: total ? resolved / total : 0,
    avgTreatmentMs,
  });
}

