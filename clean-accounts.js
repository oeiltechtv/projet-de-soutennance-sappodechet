// Script simple pour nettoyer les comptes
const accounts = [
  'mailto:mailto:coach5083@gmail.com',
  'troisieme395@gmail.com',
  'neuf472@gmail.com'
];

async function cleanAccounts() {
  for (const email of accounts) {
    try {
      const cleanEmail = email.replace(/^mailto:/, '').replace(/^mailto:/, '');
      
      const response = await fetch('http://localhost:5000/api/admin/activate-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email: cleanEmail })
      });
      
      const result = await response.json();
      console.log(`✅ ${cleanEmail}:`, result.message || 'Activé');
    } catch (error) {
      console.error(`❌ ${email}:`, error.message);
    }
  }
}

cleanAccounts();