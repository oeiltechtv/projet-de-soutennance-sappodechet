import mongoose from 'mongoose';

const signalementSchema = new mongoose.Schema(
  {
    creePar: { type: mongoose.Schema.Types.ObjectId, ref: 'Utilisateur', required: true, index: true },
    lieu: { type: String, required: true },
    quartier: { type: String, index: true },
    typeDechet: {
      type: String,
      enum: [
        'plastique',
        'verre',
        'papier',
        'metal',
        'vegetaux',
        'dangereux',
        'encombrant',
        'menager',
        'autre',
      ],
      default: 'autre',
      index: true,
    },
    description: { type: String },
    photoAvantUrl: { type: String },
    photoApresUrl: { type: String },
    statut: { type: String, enum: ['en_attente', 'en_cours', 'resolu'], default: 'en_attente', index: true },
    commentaire: { type: String }, // Commentaire de l'admin/agent visible par le citoyen
    historique: [
      {
        statut: { type: String, enum: ['en_attente', 'en_cours', 'resolu'] },
        commentaire: String,
        photoUrl: String,
        misAJourPar: { type: mongoose.Schema.Types.ObjectId, ref: 'Utilisateur' },
        misAJourLe: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

const Signalement = mongoose.model('Signalement', signalementSchema);
export default Signalement;

