// Script pour activer tous les comptes non vérifiés
import fetch from 'node-fetch';

const emails = [
  'troisieme395@gmail.com',
  'neuf472@gmail.com'
];

async function activateUsers() {
  for (const email of emails) {
    try {
      const response = await fetch('http://localhost:5000/api/admin/activate-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email })
      });
      
      const result = await response.json();
      console.log(`✅ ${email}:`, result.message);
    } catch (error) {
      console.error(`❌ ${email}:`, error.message);
    }
  }
}

activateUsers();