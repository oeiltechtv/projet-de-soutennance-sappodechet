// Activer le compte coach5083@gmail.com
fetch('http://localhost:5000/api/admin/activate-user', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ email: 'coach5083@gmail.com' })
})
.then(res => res.json())
.then(data => {
  console.log('✅ Résultat:', data);
  console.log('🔑 Vous pouvez maintenant vous connecter avec coach5083@gmail.com');
})
.catch(err => console.error('❌ Erreur:', err));