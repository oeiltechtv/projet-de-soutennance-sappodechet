import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

// Configuration du transporteur email
const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    },
    tls: {
      rejectUnauthorized: false
    },
    connectionTimeout: 60000, // 60 secondes
    greetingTimeout: 30000,    // 30 secondes
    socketTimeout: 60000       // 60 secondes
  });
};

// Template HTML simplifié pour les emails
const getEmailTemplate = (title, content, buttonText, buttonUrl) => {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
      <div style="background: white; padding: 30px; border-radius: 8px; border: 1px solid #ddd;">
        
        <div style="text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #4CAF50;">
          <h1 style="color: #4CAF50; margin: 0; font-size: 24px;">🌱 SappoDéchet</h1>
          <p style="color: #666; margin: 10px 0 0 0;">Plateforme de gestion des déchets en Guinée</p>
        </div>
        
        <div style="margin: 20px 0; font-size: 16px; line-height: 1.6; color: #333;">
          ${content}
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${buttonUrl}" style="display: inline-block; background-color: #4CAF50; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">${buttonText}</a>
        </div>
        
        <div style="background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; color: #856404; font-size: 14px;">
          ⚠️ <strong>Important :</strong> Ce lien expire dans 24 heures pour votre sécurité.
        </div>
        
        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; text-align: center; color: #666; font-size: 12px;">
          <p>Cet email a été envoyé automatiquement par SappoDéchet.</p>
          <p>© 2025 SappoDéchet - Ensemble pour un environnement plus propre 🌍</p>
        </div>
        
      </div>
    </div>
  `;
};

// Envoyer un email de bienvenue
const sendWelcomeEmail = async (email, userName) => {
  try {
    console.log('📧 Envoi email de bienvenue à:', email);
    console.log('👤 Nom utilisateur:', userName);
    console.log('📮 EMAIL_USER:', process.env.EMAIL_USER);
    
    const transporter = createTransporter();
    await transporter.verify();
    console.log('✅ Connexion SMTP vérifiée');
    
    const mailOptions = {
      from: `"SappoDéchet" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: '🎉 Bienvenue sur SappoDéchet !',
      text: `Bonjour ${userName},\n\nFélicitations ! Votre compte a été créé avec succès sur SappoDéchet.\n\nVous pouvez maintenant vous connecter et utiliser notre plateforme.\n\nMerci !\nÉquipe SappoDéchet`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
          <div style="background: white; padding: 30px; border-radius: 8px; border: 1px solid #ddd;">
            
            <div style="text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #4CAF50;">
              <h1 style="color: #4CAF50; margin: 0; font-size: 24px;">🌱 SappoDéchet</h1>
              <p style="color: #666; margin: 10px 0 0 0;">Plateforme de gestion des déchets en Guinée</p>
            </div>
            
            <div style="margin: 20px 0; font-size: 16px; line-height: 1.6; color: #333;">
              <h2 style="color: #4CAF50;">Bienvenue ${userName} ! 🎉</h2>
              <p>Félicitations ! Votre compte a été créé avec succès sur SappoDéchet.</p>
              <p><strong>Vous pouvez maintenant vous connecter</strong> et commencer à utiliser notre plateforme pour :</p>
              <ul style="color: #555; margin: 15px 0;">
                <li>📍 Signaler des déchets dans votre localité</li>
                <li>📅 Consulter les horaires de collecte</li>
                <li>🏆 Participer au système de gamification</li>
                <li>📊 Suivre vos contributions environnementales</li>
              </ul>
              <p>Ensemble, contribuons à un environnement plus propre ! 🌍</p>
            </div>
            
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; text-align: center; color: #666; font-size: 12px;">
              <p>Merci de rejoindre SappoDéchet !</p>
              <p>© 2025 SappoDéchet - Ensemble pour un environnement plus propre 🌍</p>
            </div>
            
          </div>
        </div>
      `
    };

    console.log('📤 Tentative d\'envoi...');
    const result = await transporter.sendMail(mailOptions);
    console.log('✅ Email de bienvenue envoyé avec succès!');
    console.log('📨 Message ID:', result.messageId);
    console.log('📧 Accepté par:', result.accepted);
    console.log('📧 Rejeté par:', result.rejected);
    return result;
  } catch (error) {
    console.error('❌ ERREUR DÉTAILLÉE envoi email:', {
      message: error.message,
      code: error.code,
      command: error.command,
      response: error.response,
      responseCode: error.responseCode
    });
    throw error;
  }
};

// Envoyer un email de réinitialisation de mot de passe
const sendPasswordResetEmail = async (email, token, userName) => {
  try {
    const transporter = createTransporter();
    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${token}`;
    
    const content = `
      <h2>Réinitialisation de votre mot de passe 🔐</h2>
      <p>Bonjour ${userName},</p>
      <p>Vous avez demandé la réinitialisation de votre mot de passe sur SappoDéchet.</p>
      <p>Cliquez sur le bouton ci-dessous pour créer un nouveau mot de passe :</p>
    `;

    const mailOptions = {
      from: `"SappoDéchet" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: '🔐 Réinitialisation de votre mot de passe SappoDéchet',
      html: getEmailTemplate(
        'Réinitialisation mot de passe',
        content,
        '🔑 Réinitialiser mon mot de passe',
        resetUrl
      ).replace('Ce lien expire dans 24 heures', 'Ce lien expire dans 15 minutes')
    };

    const result = await transporter.sendMail(mailOptions);
    console.log('✅ Email de réinitialisation envoyé:', result.messageId);
    return result;
  } catch (error) {
    console.error('❌ Erreur envoi email de réinitialisation:', error);
    throw error;
  }
};

// Envoyer un email de confirmation de réinitialisation
const sendPasswordResetConfirmation = async (email, userName) => {
  try {
    const transporter = createTransporter();
    
    const content = `
      <h2>Mot de passe modifié avec succès ✅</h2>
      <p>Bonjour ${userName},</p>
      <p>Votre mot de passe a été modifié avec succès.</p>
      <p>Si vous n'êtes pas à l'origine de cette modification, contactez-nous immédiatement.</p>
    `;

    const mailOptions = {
      from: `"SappoDéchet" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: '✅ Mot de passe modifié - SappoDéchet',
      html: getEmailTemplate(
        'Mot de passe modifié',
        content,
        '🏠 Retour à l\'accueil',
        process.env.CLIENT_URL
      )
    };

    const result = await transporter.sendMail(mailOptions);
    console.log('✅ Email de confirmation envoyé:', result.messageId);
    return result;
  } catch (error) {
    console.error('❌ Erreur envoi email de confirmation:', error);
    throw error;
  }
};

export {
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendPasswordResetConfirmation
};