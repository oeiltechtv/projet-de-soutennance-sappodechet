import mongoose from 'mongoose';
import Utilisateur from '../src/models/User.js';
import dotenv from 'dotenv';

dotenv.config();

async function clearUserQuartiers() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connecté à MongoDB');

    // Supprimer tous les quartiers des utilisateurs
    const result = await Utilisateur.updateMany(
      {},
      { $unset: { quartier: "" } }
    );

    console.log(`🧹 ${result.modifiedCount} utilisateurs mis à jour`);
    console.log('✅ Quartiers des utilisateurs supprimés');
    console.log('📍 Le classement utilisera maintenant uniquement les quartiers des signalements');

  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB');
  }
}

clearUserQuartiers();