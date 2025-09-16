// Script simple pour activer un utilisateur
const email = 'troisieme395@gmail.com';

fetch('http://localhost:5000/api/admin/activate-user', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ email })
})
.then(res => res.json())
.then(data => console.log('✅ Résultat:', data))
.catch(err => console.error('❌ Erreur:', err));