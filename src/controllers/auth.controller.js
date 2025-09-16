import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { validationResult } from 'express-validator';
import Utilisateur from '../models/User.js';
import { sendWelcomeEmail, sendPasswordResetEmail, sendPasswordResetConfirmation } from '../services/mailer.js';

// Génération des tokens JWT
function signTokens(user) {
  const accessToken = jwt.sign(
    { 
      id: user._id.toString(),
      role: user.role
    },               
    process.env.JWT_SECRET,
    {
      subject: user._id.toString(),
      expiresIn: '1h',
    }
  );
  return { accessToken };
}

// Inscription d'un utilisateur
async function register(req, res) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { nomComplet, email, password, role, telephone, adresse, quartier } = req.body;

    // Vérifier si l'email existe déjà
    const exists = await Utilisateur.findOne({ email });
    if (exists) return res.status(409).json({ message: 'Email déjà utilisé' });

    // Hasher le mot de passe
    const passwordHash = await bcrypt.hash(password, 12);

    // Définir le rôle par défaut à 'citoyen' si non fourni
    const userRole = ['citoyen', 'agent', 'admin'].includes(role) ? role : 'citoyen';

    // Gérer la photo de profil
    let photoProfil = undefined;
    if (req.file) {
      photoProfil = req.file.filename;
    }

    // Créer l'utilisateur (activé automatiquement)
    const user = await Utilisateur.create({ 
      nomComplet, 
      email, 
      passwordHash, 
      role: userRole,
      telephone: telephone || undefined,
      adresse: adresse || undefined,
      quartier: quartier || undefined,
      photoProfil: photoProfil,
      isVerified: true // Activé automatiquement
    });
    
    console.log('✅ Compte créé et activé:', { email: user.email, isVerified: user.isVerified });

    // Envoyer l'email de bienvenue
    try {
      await sendWelcomeEmail(email, nomComplet);
      console.log('✅ Email de bienvenue envoyé à:', email);
    } catch (emailError) {
      console.error('❌ Erreur envoi email:', emailError);
      console.log('⚠️ Compte créé mais email non envoyé');
    }

    res.status(201).json({ 
      message: 'Compte créé avec succès. Vous pouvez maintenant vous connecter.',
      user: {
        _id: user._id,
        nomComplet: user.nomComplet,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified
      }
    });
  } catch (error) {
    console.error('❌ Erreur inscription:', error);
    res.status(500).json({ message: 'Erreur lors de l\'inscription' });
  }
}

// Connexion d'un utilisateur
async function login(req, res) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { email, password } = req.body;
    console.log('🔍 Tentative de connexion pour:', email);

    const user = await Utilisateur.findOne({ email });
    if (!user) {
      console.log('❌ Utilisateur non trouvé:', email);
      return res.status(401).json({ message: 'Identifiants invalides' });
    }

    console.log('✅ Utilisateur trouvé:', { email: user.email, isVerified: user.isVerified, actif: user.actif });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      console.log('❌ Mot de passe incorrect pour:', email);
      return res.status(401).json({ 
        message: 'Mot de passe incorrect',
        type: 'INVALID_PASSWORD'
      });
    }

    console.log('✅ Mot de passe correct');

    // Activer automatiquement le compte s'il ne l'est pas
    if (!user.isVerified) {
      console.log('⚠️ Activation automatique du compte:', email);
      user.isVerified = true;
      await user.save();
      console.log('✅ Compte activé automatiquement');
    }

    // Vérifier si le compte est actif
    if (!user.actif) {
      console.log('⚠️ Compte désactivé pour:', email);
      return res.status(403).json({ message: 'Votre compte a été désactivé. Contactez l\'administrateur.' });
    }

    console.log('✅ Connexion réussie pour:', email);
    const tokens = signTokens(user);
    res.json({ user, ...tokens });
  } catch (error) {
    console.error('❌ Erreur connexion:', error);
    res.status(500).json({ message: 'Erreur lors de la connexion' });
  }
}

// Récupérer son profil
async function me(req, res) {
  const user = await Utilisateur.findById(req.user.id);
  if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' });
  res.json({ user });
}

// Vérification de l'email
async function verifyEmail(req, res) {
  try {
    const { token } = req.params;

    const user = await Utilisateur.findOne({
      emailVerificationToken: token,
      emailVerificationExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ 
        message: 'Token de vérification invalide ou expiré. Demandez un nouveau lien de vérification.' 
      });
    }

    // Activer le compte
    user.isVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();

    console.log('✅ Email vérifié pour:', user.email);

    res.json({ 
      message: 'Email vérifié avec succès ! Vous pouvez maintenant vous connecter.',
      verified: true 
    });
  } catch (error) {
    console.error('❌ Erreur vérification email:', error);
    res.status(500).json({ message: 'Erreur lors de la vérification' });
  }
}

// Renvoyer un email de vérification
async function resendVerification(req, res) {
  try {
    const { email } = req.body;

    const user = await Utilisateur.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'Aucun compte trouvé avec cet email' });
    }

    if (user.isVerified) {
      return res.status(400).json({ message: 'Ce compte est déjà vérifié' });
    }

    // Générer un nouveau token
    const emailVerificationToken = crypto.randomBytes(32).toString('hex');
    const emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

    user.emailVerificationToken = emailVerificationToken;
    user.emailVerificationExpires = emailVerificationExpires;
    await user.save();

    // Envoyer l'email de bienvenue
    await sendWelcomeEmail(email, user.nomComplet);

    res.json({ message: 'Email de vérification renvoyé avec succès' });
  } catch (error) {
    console.error('❌ Erreur renvoi vérification:', error);
    res.status(500).json({ message: 'Erreur lors du renvoi de l\'email' });
  }
}

// Demande de réinitialisation de mot de passe (vérification email)
async function forgotPassword(req, res) {
  try {
    const { email } = req.body;

    const user = await Utilisateur.findOne({ email });
    if (!user) {
      return res.status(404).json({ 
        message: 'Aucun compte trouvé avec cet email' 
      });
    }

    // Générer un token temporaire pour la session
    const resetToken = crypto.randomBytes(32).toString('hex');
    const passwordResetExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    user.passwordResetToken = resetToken;
    user.passwordResetExpires = passwordResetExpires;
    await user.save();

    console.log('✅ Email vérifié pour:', email);
    res.json({ 
      message: 'Email vérifié avec succès',
      token: resetToken // Retourner le token pour l'étape suivante
    });
  } catch (error) {
    console.error('❌ Erreur forgot password:', error);
    res.status(500).json({ message: 'Erreur lors de la vérification' });
  }
}

// Changement direct de mot de passe
async function changePasswordDirect(req, res) {
  try {
    const { email, password } = req.body;

    if (!password || password.length < 6) {
      return res.status(400).json({ 
        message: 'Le mot de passe doit contenir au moins 6 caractères' 
      });
    }

    const user = await Utilisateur.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur introuvable' });
    }

    // Hasher le nouveau mot de passe
    const passwordHash = await bcrypt.hash(password, 12);

    // Mettre à jour le mot de passe
    user.passwordHash = passwordHash;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    // Envoyer email de confirmation
    try {
      await sendPasswordResetConfirmation(user.email, user.nomComplet);
    } catch (emailError) {
      console.error('❌ Erreur envoi confirmation:', emailError);
    }

    console.log('✅ Mot de passe modifié pour:', user.email);

    res.json({ 
      message: 'Mot de passe modifié avec succès. Vous pouvez maintenant vous connecter.' 
    });
  } catch (error) {
    console.error('❌ Erreur changement mot de passe:', error);
    res.status(500).json({ message: 'Erreur lors de la modification' });
  }
}

// Réinitialisation du mot de passe
async function resetPassword(req, res) {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password || password.length < 6) {
      return res.status(400).json({ 
        message: 'Le mot de passe doit contenir au moins 6 caractères' 
      });
    }

    const user = await Utilisateur.findOne({
      passwordResetToken: token,
      passwordResetExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ 
        message: 'Token de réinitialisation invalide ou expiré' 
      });
    }

    // Hasher le nouveau mot de passe
    const passwordHash = await bcrypt.hash(password, 12);

    // Mettre à jour le mot de passe et supprimer les tokens
    user.passwordHash = passwordHash;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    // Envoyer email de confirmation
    try {
      await sendPasswordResetConfirmation(user.email, user.nomComplet);
    } catch (emailError) {
      console.error('❌ Erreur envoi confirmation:', emailError);
    }

    console.log('✅ Mot de passe réinitialisé pour:', user.email);

    res.json({ 
      message: 'Mot de passe réinitialisé avec succès. Vous pouvez maintenant vous connecter.' 
    });
  } catch (error) {
    console.error('❌ Erreur reset password:', error);
    res.status(500).json({ message: 'Erreur lors de la réinitialisation' });
  }
}

// Mise à jour du profil
async function updateProfile(req, res) {
  const { nomComplet, telephone, adresse, quartier } = req.body;

  const user = await Utilisateur.findByIdAndUpdate(
    req.user.id,
    { $set: { nomComplet, telephone, adresse, quartier } },
    { new: true }
  );

  if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' });

  res.json({ user });
}

export {
  register,
  login,
  me,
  verifyEmail,
  resendVerification,
  forgotPassword,
  resetPassword,
  updateProfile,
  changePasswordDirect
};