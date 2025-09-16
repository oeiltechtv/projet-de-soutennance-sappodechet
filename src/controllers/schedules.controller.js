import { validationResult } from 'express-validator';
import PlanningCollecte from '../models/Schedule.js';

export async function createSchedule(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { quartier, date, description } = req.body;
  const schedule = await PlanningCollecte.create({ quartier, date, description, creePar: req.user.id });
  res.status(201).json({ schedule });
}

export async function listSchedules(req, res) {
  const { quartier, from, to } = req.query;
  const filter = { publie: true };
  if (quartier) filter.quartier = quartier;
  if (from || to) filter.date = {};
  if (from) filter.date.$gte = new Date(from);
  if (to) filter.date.$lte = new Date(to);
  const schedules = await PlanningCollecte.find(filter).sort({ date: 1 });
  res.json({ data: schedules });
}

export async function updateSchedule(req, res) {
  const { quartier, date, description, publie } = req.body;
  const schedule = await PlanningCollecte.findByIdAndUpdate(
    req.params.id,
    { $set: { quartier, date, description, publie } },
    { new: true }
  );
  if (!schedule) return res.status(404).json({ message: 'Planning introuvable' });
  res.json({ schedule });
}

export async function deleteSchedule(req, res) {
  const schedule = await PlanningCollecte.findById(req.params.id);
  if (!schedule) return res.status(404).json({ message: 'Planning introuvable' });
  await schedule.deleteOne();
  res.json({ success: true });
}

