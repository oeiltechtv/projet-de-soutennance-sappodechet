import mongoose from 'mongoose';

const planningCollecteSchema = new mongoose.Schema(
  {
    quartier: { type: String, required: true, index: true },
    date: { type: Date, required: true, index: true },
    description: { type: String },
    creePar: { type: mongoose.Schema.Types.ObjectId, ref: 'Utilisateur' },
    publie: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const PlanningCollecte = mongoose.model('PlanningCollecte', planningCollecteSchema);
export default PlanningCollecte;

