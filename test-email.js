import { sendVerificationEmail } from './src/services/mailer.js';

async function testEmail() {
  try {
    console.log('🧪 Test d\'envoi d\'email...');
    await sendVerificationEmail(
      'ibrahimasorybah2024@gmail.com', // Votre propre email pour test
      'test-token-123',
      'Test User'
    );
    console.log('✅ Test réussi !');
  } catch (error) {
    console.error('❌ Test échoué:', error.message);
  }
}

testEmail();