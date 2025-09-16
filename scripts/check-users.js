import mongoose from 'mongoose';
import Utilisateur from '../src/models/User.js';
import dotenv from 'dotenv';

dotenv.config();

async function checkUsers() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connecté à MongoDB');

    // Lister tous les utilisateurs
    const users = await Utilisateur.find({}).select('nomComplet quartier points');

    console.log(`📋 Total utilisateurs: ${users.length}`);
    users.forEach(user => {
      console.log(`- ${user.nomComplet}: quartier="${user.quartier || 'VIDE'}" points=${user.points}`);
    });

  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB');
  }
}

checkUsers();