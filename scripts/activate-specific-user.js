import fetch from 'node-fetch';

async function activateUser() {
  try {
    // Simuler une vérification d'email en appelant directement l'API
    const response = await fetch('http://localhost:5000/api/auth/verify/fake-token-for-troisieme395', {
      method: 'GET'
    });
    
    console.log('Réponse:', response.status);
    
    if (response.ok) {
      console.log('✅ Utilisateur activé avec succès');
    } else {
      console.log('❌ Erreur activation');
    }
  } catch (error) {
    console.error('❌ Erreur:', error.message);
  }
}

activateUser();