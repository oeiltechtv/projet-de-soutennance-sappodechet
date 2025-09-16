import mongoose from 'mongoose';
import Utilisateur from '../src/models/User.js';
import dotenv from 'dotenv';

dotenv.config();

async function activateAllUsers() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connecté à MongoDB');

    const result = await Utilisateur.updateMany(
      { email: 'troisieme395@gmail.com' },
      { $set: { isVerified: true } }
    );

    console.log(`✅ ${result.modifiedCount} utilisateurs activés`);
    
    const users = await Utilisateur.find({}, 'email nomComplet isVerified');
    console.log('📋 Utilisateurs dans la base:');
    users.forEach(user => {
      console.log(`- ${user.email} (${user.nomComplet}) - Vérifié: ${user.isVerified}`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error);
    process.exit(1);
  }
}

activateAllUsers();