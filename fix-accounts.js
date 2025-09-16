import mongoose from 'mongoose';
import Utilisateur from './src/models/User.js';
import dotenv from 'dotenv';

dotenv.config();

async function fixAccounts() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connecté à MongoDB');

    // 1. Corriger les emails avec "mailto:"
    const corruptedEmails = await Utilisateur.find({ 
      email: { $regex: /^mailto:/ } 
    });
    
    for (const user of corruptedEmails) {
      const cleanEmail = user.email.replace(/^mailto:/, '').replace(/^mailto:/, '');
      console.log(`🔧 Correction: ${user.email} → ${cleanEmail}`);
      
      await Utilisateur.updateOne(
        { _id: user._id },
        { 
          $set: { 
            email: cleanEmail,
            isVerified: true // Activer automatiquement
          }
        }
      );
    }

    // 2. Activer tous les comptes non vérifiés
    const result = await Utilisateur.updateMany(
      { isVerified: false },
      { $set: { isVerified: true } }
    );

    console.log(`✅ ${result.modifiedCount} comptes activés`);
    
    // 3. Afficher tous les comptes
    const users = await Utilisateur.find({}, 'email nomComplet isVerified');
    console.log('📋 Comptes dans la base:');
    users.forEach(user => {
      console.log(`- ${user.email} (${user.nomComplet}) - Vérifié: ${user.isVerified}`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error);
    process.exit(1);
  }
}

fixAccounts();