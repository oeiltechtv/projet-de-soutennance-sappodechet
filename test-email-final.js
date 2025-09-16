import { sendVerificationEmail } from './src/services/mailer.js';

async function testEmailContent() {
  try {
    console.log('🧪 Test final de l\'email...');
    
    // Test avec votre email
    const testEmail = 'ibrahimasorybah2024@gmail.com'; // Remplacez par votre email
    const testToken = 'test-token-123456';
    const testName = 'Test User';
    
    console.log('📧 Envoi vers:', testEmail);
    console.log('👤 Nom:', testName);
    console.log('🔗 Token:', testToken);
    
    await sendVerificationEmail(testEmail, testToken, testName);
    
    console.log('✅ Email envoyé avec succès !');
    console.log('📱 Vérifiez votre boîte email maintenant.');
    console.log('🔍 Vous devriez voir :');
    console.log('   - Sujet: "Activez votre compte SappoDéchet"');
    console.log('   - Contenu: Message de bienvenue avec bouton');
    console.log('   - Lien d\'activation visible');
    
  } catch (error) {
    console.error('❌ Erreur test email:', error.message);
  }
}

testEmailContent();