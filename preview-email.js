const fs = require('fs');
require('dotenv').config();

// Template HTML pour les emails (copié du mailer.js)
const getEmailTemplate = (title, content, buttonText, buttonUrl) => {
  return `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title}</title>
      <style>
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
          background-color: #f4f4f4;
        }
        .container {
          background: white;
          padding: 40px;
          border-radius: 10px;
          box-shadow: 0 0 20px rgba(0,0,0,0.1);
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
          padding-bottom: 20px;
          border-bottom: 2px solid #4CAF50;
        }
        .logo {
          font-size: 28px;
          font-weight: bold;
          color: #4CAF50;
          margin-bottom: 10px;
        }
        .subtitle {
          color: #666;
          font-size: 16px;
        }
        .content {
          margin: 30px 0;
          font-size: 16px;
          line-height: 1.8;
        }
        .button {
          display: inline-block;
          background: linear-gradient(135deg, #4CAF50, #45a049);
          color: white;
          padding: 15px 30px;
          text-decoration: none;
          border-radius: 25px;
          font-weight: bold;
          margin: 20px 0;
          box-shadow: 0 4px 15px rgba(76, 175, 80, 0.3);
          transition: all 0.3s ease;
        }
        .button:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(76, 175, 80, 0.4);
        }
        .footer {
          margin-top: 40px;
          padding-top: 20px;
          border-top: 1px solid #eee;
          text-align: center;
          color: #666;
          font-size: 14px;
        }
        .warning {
          background: #fff3cd;
          border: 1px solid #ffeaa7;
          padding: 15px;
          border-radius: 5px;
          margin: 20px 0;
          color: #856404;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">🌱 SappoDéchet</div>
          <div class="subtitle">Plateforme de gestion des déchets en Guinée</div>
        </div>
        
        <div class="content">
          ${content}
        </div>
        
        <div style="text-align: center;">
          <a href="${buttonUrl}" class="button">${buttonText}</a>
        </div>
        
        <div class="warning">
          ⚠️ <strong>Important :</strong> Ce lien expire dans 24 heures pour votre sécurité.
        </div>
        
        <div class="footer">
          <p>Cet email a été envoyé automatiquement par SappoDéchet.</p>
          <p>Si vous n'avez pas demandé cette action, ignorez cet email.</p>
          <p>© 2024 SappoDéchet - Ensemble pour un environnement plus propre 🌍</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

// Générer les previews
console.log('📧 Génération des previews d\'emails...');

// 1. Email de vérification
const verificationContent = `
  <h2>Bienvenue sur SappoDéchet, Abdou Conte ! 🎉</h2>
  <p>Merci de vous être inscrit(e) sur notre plateforme de gestion des déchets.</p>
  <p>Pour activer votre compte et commencer à contribuer à un environnement plus propre, veuillez confirmer votre adresse email en cliquant sur le bouton ci-dessous :</p>
`;

const verificationHtml = getEmailTemplate(
  'Confirmation de compte',
  verificationContent,
  '✅ Confirmer mon compte',
  `${process.env.CLIENT_URL}/verify/sample-token-123`
);

// 2. Email de réinitialisation
const resetContent = `
  <h2>Réinitialisation de votre mot de passe 🔐</h2>
  <p>Bonjour Abdou Conte,</p>
  <p>Vous avez demandé la réinitialisation de votre mot de passe sur SappoDéchet.</p>
  <p>Cliquez sur le bouton ci-dessous pour créer un nouveau mot de passe :</p>
`;

const resetHtml = getEmailTemplate(
  'Réinitialisation mot de passe',
  resetContent,
  '🔑 Réinitialiser mon mot de passe',
  `${process.env.CLIENT_URL}/reset-password/sample-token-456`
).replace('Ce lien expire dans 24 heures', 'Ce lien expire dans 15 minutes');

// 3. Email de confirmation
const confirmationContent = `
  <h2>Mot de passe modifié avec succès ✅</h2>
  <p>Bonjour Abdou Conte,</p>
  <p>Votre mot de passe a été modifié avec succès.</p>
  <p>Si vous n'êtes pas à l'origine de cette modification, contactez-nous immédiatement.</p>
`;

const confirmationHtml = getEmailTemplate(
  'Mot de passe modifié',
  confirmationContent,
  '🏠 Retour à l\'accueil',
  process.env.CLIENT_URL
);

// Sauvegarder les fichiers
fs.writeFileSync('email-verification-preview.html', verificationHtml);
fs.writeFileSync('email-reset-preview.html', resetHtml);
fs.writeFileSync('email-confirmation-preview.html', confirmationHtml);

console.log('✅ Previews générés:');
console.log('📄 email-verification-preview.html');
console.log('📄 email-reset-preview.html');
console.log('📄 email-confirmation-preview.html');
console.log('\n🌐 Ouvrez ces fichiers dans votre navigateur pour voir le rendu!');