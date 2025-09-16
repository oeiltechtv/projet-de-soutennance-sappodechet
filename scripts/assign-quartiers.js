import mongoose from 'mongoose';
import Utilisateur from '../src/models/User.js';
import dotenv from 'dotenv';

dotenv.config();

async function assignQuartiers() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connecté à MongoDB');

    const quartiers = ['Bambeto', 'Kaloum', 'Matam', 'Dixinn', 'Ratoma', 'Matoto', 'Hafia'];
    
    // Récupérer tous les utilisateurs sans quartier
    const users = await Utilisateur.find({ 
      $or: [
        { quartier: { $exists: false } },
        { quartier: null },
        { quartier: '' }
      ]
    });

    console.log(`📋 ${users.length} utilisateurs sans quartier trouvés`);

    // Assigner un quartier aléatoire à chaque utilisateur
    for (let i = 0; i < users.length; i++) {
      const user = users[i];
      const quartier = quartiers[i % quartiers.length]; // Distribution cyclique
      
      await Utilisateur.findByIdAndUpdate(user._id, { quartier });
      console.log(`✅ ${user.nomComplet} → ${quartier}`);
    }

    console.log('🎉 Attribution des quartiers terminée !');

    // Vérifier le résultat
    const updatedUsers = await Utilisateur.find({}).select('nomComplet quartier points');
    console.log('\n📋 Utilisateurs après attribution:');
    updatedUsers.forEach(user => {
      console.log(`- ${user.nomComplet}: "${user.quartier}" (${user.points} points)`);
    });

  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB');
  }
}

assignQuartiers();