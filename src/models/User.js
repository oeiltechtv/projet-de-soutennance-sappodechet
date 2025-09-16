import mongoose from 'mongoose';

const utilisateurSchema = new mongoose.Schema(
  {
    nomComplet: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['citoyen', 'agent', 'admin'], default: 'citoyen', index: true },
    actif: { type: Boolean, default: true },
    isVerified: { type: Boolean, default: false },
    telephone: {
      type: String,
      trim: true,
      validate: {
        validator: (v) => !v || /^\+224\d{9}$/.test(v),
        message: 'Le numéro doit être au format guinéen +224 suivi de 9 chiffres',
      },
    },
    adresse: { type: String },
    points: { type: Number, default: 0, min: 0 },
    quartier: { type: String, trim: true },
    photoProfil: { type: String, trim: true },
    jetonReinit: { token: String, expiresAt: Date },
    emailVerificationToken: { type: String },
    emailVerificationExpires: { type: Date },
    passwordResetToken: { type: String },
    passwordResetExpires: { type: Date },
  },
  { timestamps: true }
);

utilisateurSchema.methods.toJSON = function toJSON() {
  const obj = this.toObject();
  delete obj.passwordHash;
  delete obj.__v;
  return obj;
};

const Utilisateur = mongoose.model('Utilisateur', utilisateurSchema);
export default Utilisateur;

