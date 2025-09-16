const mongoose = require('mongoose');
const Utilisateur = require('./src/models/Utilisateur');
require('dotenv').config();

async function fixAccount() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('🔗 Connecté à MongoDB');

    // Chercher l'utilisateur
    const user = await Utilisateur.findOne({email: 'ibrahimasorybah2024@gmail.com'});
    
    if (!user) {
      console.log('❌ Utilisateur non trouvé');
      process.exit(1);
    }

    console.log('👤 Utilisateur trouvé:', user.email);
    console.log('📧 isVerified:', user.isVerified);
    console.log('✅ actif:', user.actif);

    // Activer le compte
    await Utilisateur.updateOne(
      {email: 'ibrahimasorybah2024@gmail.com'}, 
      {isVerified: true, actif: true}
    );

    console.log('🎉 COMPTE ACTIVÉ AVEC SUCCÈS!');
    console.log('✅ Vous pouvez maintenant vous connecter');
    
  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    process.exit(0);
  }
}

fixAccount();
