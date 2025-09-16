import Signalement from '../models/Report.js';

export async function getStatistics(req, res) {
  try {
    console.log('=== DEBUT CALCUL STATISTIQUES ===');
    
    // Vérifier d'abord s'il y a des signalements
    const allReports = await Signalement.find({});
    console.log('Nombre total de signalements trouvés:', allReports.length);
    console.log('Premiers signalements:', allReports.slice(0, 3).map(r => ({
      id: r._id,
      statut: r.statut,
      typeDechet: r.typeDechet,
      quartier: r.quartier,
      createdAt: r.createdAt
    })));
    
    // Statistiques générales
    const totalSignalements = await Signalement.countDocuments();
    const signalementsTraites = await Signalement.countDocuments({ statut: 'resolu' });
    const signalementsEnCours = await Signalement.countDocuments({ statut: 'en_cours' });
    const signalementsEnAttente = await Signalement.countDocuments({ statut: 'en_attente' });
    
    console.log('Statistiques générales:', {
      total: totalSignalements,
      traites: signalementsTraites,
      enCours: signalementsEnCours,
      enAttente: signalementsEnAttente
    });

    // Évolution mensuelle (12 derniers mois)
    const evolutionMensuelle = [];
    const now = new Date();
    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const nextMonth = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      
      const count = await Signalement.countDocuments({
        createdAt: {
          $gte: date,
          $lt: nextMonth
        }
      });

      evolutionMensuelle.push({
        mois: date.toLocaleDateString('fr-FR', { month: 'short' }),
        signalements: count
      });
    }

    // Répartition par type de déchet
    const typesAggregation = await Signalement.aggregate([
      {
        $group: {
          _id: '$typeDechet',
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          name: '$_id',
          value: totalSignalements > 0 ? { $multiply: [{ $divide: ['$count', totalSignalements] }, 100] } : 0,
          _id: 0
        }
      }
    ]);
    
    console.log('Répartition par type:', typesAggregation);

    // Répartition par quartier
    const quartiersAggregation = await Signalement.aggregate([
      {
        $group: {
          _id: '$quartier',
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          name: '$_id',
          value: totalSignalements > 0 ? { $multiply: [{ $divide: ['$count', totalSignalements] }, 100] } : 0,
          _id: 0
        }
      },
      {
        $sort: { value: -1 }
      },
      {
        $limit: 10 // Top 10 des quartiers
      }
    ]);
    
    console.log('Répartition par quartier:', quartiersAggregation);

    // Statistiques par période (cette semaine, ce mois, cette année)
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    const statsThisWeek = await Signalement.countDocuments({
      createdAt: { $gte: startOfWeek }
    });

    const statsThisMonth = await Signalement.countDocuments({
      createdAt: { $gte: startOfMonth }
    });

    const statsThisYear = await Signalement.countDocuments({
      createdAt: { $gte: startOfYear }
    });

    // Temps moyen de résolution
    const resolvedReports = await Signalement.find({ 
      statut: 'resolu',
      'historique.statut': 'resolu'
    });

    let totalResolutionTime = 0;
    let resolvedCount = 0;

    resolvedReports.forEach(report => {
      const resolvedEntry = report.historique.find(h => h.statut === 'resolu');
      if (resolvedEntry) {
        const resolutionTime = new Date(resolvedEntry.createdAt) - new Date(report.createdAt);
        totalResolutionTime += resolutionTime;
        resolvedCount++;
      }
    });

    const averageResolutionTime = resolvedCount > 0 
      ? Math.round(totalResolutionTime / resolvedCount / (1000 * 60 * 60 * 24)) // en jours
      : 0;

    const statistics = {
      general: {
        totalSignalements,
        signalementsTraites,
        signalementsEnCours,
        signalementsEnAttente,
        tauxResolution: totalSignalements > 0 ? Math.round((signalementsTraites / totalSignalements) * 100) : 0,
        tempsResolutionMoyen: averageResolutionTime
      },
      periods: {
        thisWeek: statsThisWeek,
        thisMonth: statsThisMonth,
        thisYear: statsThisYear
      },
      evolutionMensuelle,
      repartitionParType: typesAggregation,
      repartitionParQuartier: quartiersAggregation
    };

    console.log('=== STATISTIQUES FINALES ===');
    console.log(JSON.stringify(statistics, null, 2));
    console.log('=== FIN CALCUL STATISTIQUES ===');

    res.json(statistics);
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    res.status(500).json({ 
      message: 'Erreur lors de la récupération des statistiques',
      error: error.message 
    });
  }
}

export async function getDetailedStatistics(req, res) {
  try {
    const { startDate, endDate, quartier, type } = req.query;
    
    // Construire le filtre
    const filter = {};
    if (startDate && endDate) {
      filter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    if (quartier) filter.quartier = quartier;
    if (type) filter.typeDechet = type;

    // Statistiques filtrées
    const totalFiltered = await Signalement.countDocuments(filter);
    const traitesFiltered = await Signalement.countDocuments({ ...filter, statut: 'resolu' });
    const enCoursFiltered = await Signalement.countDocuments({ ...filter, statut: 'en_cours' });
    const enAttenteFiltered = await Signalement.countDocuments({ ...filter, statut: 'en_attente' });

    // Évolution quotidienne sur la période
    const evolutionQuotidienne = [];
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diffTime = Math.abs(end - start);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      for (let i = 0; i <= diffDays; i++) {
        const currentDate = new Date(start);
        currentDate.setDate(start.getDate() + i);
        const nextDate = new Date(currentDate);
        nextDate.setDate(currentDate.getDate() + 1);

        const count = await Signalement.countDocuments({
          ...filter,
          createdAt: {
            $gte: currentDate,
            $lt: nextDate
          }
        });

        evolutionQuotidienne.push({
          date: currentDate.toISOString().split('T')[0],
          signalements: count
        });
      }
    }

    res.json({
      filter: { startDate, endDate, quartier, type },
      statistics: {
        total: totalFiltered,
        traites: traitesFiltered,
        enCours: enCoursFiltered,
        enAttente: enAttenteFiltered,
        tauxResolution: totalFiltered > 0 ? Math.round((traitesFiltered / totalFiltered) * 100) : 0
      },
      evolutionQuotidienne
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques détaillées:', error);
    res.status(500).json({ 
      message: 'Erreur lors de la récupération des statistiques détaillées',
      error: error.message 
    });
  }
}
