import { validationResult } from 'express-validator';
import Signalement from '../models/Report.js';
import socketManager from '../socket/socketManager.js';
import { addPoints } from './gamification.controller.js';

export async function createReport(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  
  console.log('Création signalement - Body:', req.body);
  console.log('Création signalement - File:', req.file);
  console.log('Création signalement - User:', req.user);
  
  const { lieu, quartier, typeDechet, description } = req.body;
  const photoAvantUrl = req.file ? `/uploads/${req.file.filename}` : undefined;
  
  console.log('Photo URL générée:', photoAvantUrl);
  
  const report = await Signalement.create({
    creePar: req.user.id,
    lieu,
    quartier,
    typeDechet,
    description,
    photoAvantUrl,
  });
  
  console.log('Signalement créé:', report);
  
  // 🎮 Gamification: Ajouter 10 points pour un nouveau signalement
  try {
    await addPoints(req.user.id, 10, 'nouveau signalement');
    await socketManager.notifyUserPointsEarned(req.user.id, 10, 'votre nouveau signalement');
  } catch (error) {
    console.error('Erreur ajout points:', error);
  }
  
  // 🔔 Notification: Alerter les admins
  try {
    await socketManager.notifyAdminsNewReport(report);
  } catch (error) {
    console.error('Erreur notification admins:', error);
  }
  
  res.status(201).json({ report });
}

export async function listMyReports(req, res) {
  const { status } = req.query;
  const filter = { creePar: req.user.id };
  if (status) filter.statut = status;
  const reports = await Signalement.find(filter).sort({ createdAt: -1 });
  console.log('Signalements utilisateur récupérés:', reports.length);
  console.log('Premier signalement:', reports[0] ? {
    id: reports[0]._id,
    statut: reports[0].statut,
    commentaire: reports[0].commentaire
  } : 'Aucun signalement');
  res.json({ data: reports });
}

export async function updateMyReport(req, res) {
  const { id } = req.params;
  const report = await Signalement.findOne({ _id: id, creePar: req.user.id });
  if (!report) return res.status(404).json({ message: 'Signalement introuvable' });
  if (report.statut !== 'en_attente') {
    return res.status(400).json({ message: 'Modification impossible après traitement' });
  }
  const { lieu, quartier, typeDechet, description } = req.body;
  report.lieu = lieu ?? report.lieu;
  report.quartier = quartier ?? report.quartier;
  report.typeDechet = typeDechet ?? report.typeDechet;
  report.description = description ?? report.description;
  await report.save();
  res.json({ report });
}

export async function deleteMyReport(req, res) {
  const { id } = req.params;
  const report = await Signalement.findOne({ _id: id, creePar: req.user.id });
  if (!report) return res.status(404).json({ message: 'Signalement introuvable' });
  
  // Permettre la suppression seulement si le signalement est en attente ou résolu
  if (report.statut !== 'en_attente' && report.statut !== 'resolu') {
    return res.status(400).json({ message: 'Suppression impossible : le signalement est en cours de traitement' });
  }
  
  await report.deleteOne();
  res.json({ success: true });
}

export async function listAllReports(req, res) {
  const { quartier, status, type, from, to, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (quartier) filter.quartier = quartier;
  if (status) filter.statut = status;
  if (type) filter.typeDechet = type;
  if (from || to) filter.createdAt = {};
  if (from) filter.createdAt.$gte = new Date(from);
  if (to) filter.createdAt.$lte = new Date(to);
  const data = await Signalement.find(filter)
    .populate('creePar', 'nomComplet email role')
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .sort({ createdAt: -1 });
  const total = await Signalement.countDocuments(filter);
  res.json({ data, total });
}

export async function setStatus(req, res) {
  const { id } = req.params;
  const { status, comment } = req.body;
  const photoApresUrl = req.file ? `/uploads/${req.file.filename}` : req.body.photoApresUrl;
  const report = await Signalement.findById(id);
  if (!report) return res.status(404).json({ message: 'Signalement introuvable' });
  
  console.log('Mise à jour statut - Status:', status, 'Comment:', comment, 'Photo:', photoApresUrl);
  
  const oldStatus = report.statut;
  report.statut = status;
  if (comment) {
    report.commentaire = comment; // Sauvegarder le commentaire principal
    console.log('Commentaire sauvegardé:', comment);
  }
  if (photoApresUrl) report.photoApresUrl = photoApresUrl;
  report.historique.push({ statut: status, commentaire: comment, photoUrl: photoApresUrl, misAJourPar: req.user.id });
  await report.save();
  
  // 🎮 Gamification: Ajouter 20 points si le signalement est résolu
  if (status === 'resolu' && oldStatus !== 'resolu') {
    try {
      await addPoints(report.creePar, 20, 'signalement résolu');
      await socketManager.notifyUserPointsEarned(report.creePar, 20, 'la résolution de votre signalement');
    } catch (error) {
      console.error('Erreur ajout points résolution:', error);
    }
  }
  
  // 🔔 Notification: Alerter l'utilisateur du changement de statut
  if (oldStatus !== status) {
    try {
      await socketManager.notifyUserStatusChange(report.creePar, report, oldStatus, status);
    } catch (error) {
      console.error('Erreur notification changement statut:', error);
    }
  }
  
  console.log('Signalement mis à jour - Commentaire final:', report.commentaire);
  console.log('Signalement complet:', JSON.stringify(report, null, 2));
  res.json({ report });
}

export async function deleteReport(req, res) {
  const { id } = req.params;
  const report = await Signalement.findById(id);
  if (!report) return res.status(404).json({ message: 'Signalement introuvable' });
  
  await report.deleteOne();
  res.json({ success: true });
}

