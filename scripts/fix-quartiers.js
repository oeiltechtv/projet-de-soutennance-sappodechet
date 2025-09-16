import mongoose from 'mongoose';
import Utilisateur from '../src/models/User.js';
import dotenv from 'dotenv';

dotenv.config();

async function fixQuartiers() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connecté à MongoDB');

    // Lister tous les utilisateurs avec leurs quartiers actuels
    const users = await Utilisateur.find({ 
      quartier: { $exists: true, $ne: null, $ne: '' } 
    }).select('nomComplet quartier points');

    console.log('📋 Utilisateurs avec quartier:');
    users.forEach(user => {
      console.log(`- ${user.nomComplet}: "${user.quartier}" (${user.points} points)`);
    });

    // Nettoyer les quartiers qui sont des noms de personnes
    const updates = [];
    
    // Quartiers valides de Conakry
    const validQuartiers = [
      'bambeto', 'kaloum', 'matam', 'dixinn', 'ratoma', 'matoto',
      'hafia', 'almamya', 'boulbinet', 'tombo', 'coronthie', 'sandervalia',
      'kipé', 'sonfonia', 'kagbelen', 'koloma', 'lambandji', 'cosa'
    ];

    for (const user of users) {
      const quartierLower = user.quartier.toLowerCase();
      
      // Si le quartier ressemble à un nom de personne (contient des espaces et des majuscules)
      if (user.quartier.includes(' ') && /[A-Z]/.test(user.quartier) && 
          !validQuartiers.some(q => quartierLower.includes(q))) {
        
        console.log(`🔧 Nettoyage nécessaire pour: ${user.nomComplet} - "${user.quartier}"`);
        
        // Vider le quartier pour forcer l'utilisateur à le ressaisir correctement
        updates.push({
          updateOne: {
            filter: { _id: user._id },
            update: { $unset: { quartier: "" } }
          }
        });
      }
    }

    if (updates.length > 0) {
      console.log(`🧹 Nettoyage de ${updates.length} quartiers invalides...`);
      await Utilisateur.bulkWrite(updates);
      console.log('✅ Nettoyage terminé');
    } else {
      console.log('✅ Aucun nettoyage nécessaire');
    }

    // Afficher les quartiers restants
    const cleanUsers = await Utilisateur.find({ 
      quartier: { $exists: true, $ne: null, $ne: '' } 
    }).select('nomComplet quartier points');

    console.log('\n📋 Quartiers après nettoyage:');
    cleanUsers.forEach(user => {
      console.log(`- ${user.nomComplet}: "${user.quartier}" (${user.points} points)`);
    });

  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB');
  }
}

fixQuartiers();