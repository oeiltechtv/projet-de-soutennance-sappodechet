import { useState } from 'react';
import { 
  Box, Paper, Typography, TextField, Button, Stack, Link,
  Alert, InputAdornment, CircularProgress, Fade, IconButton
} from '@mui/material';
import { Email, ArrowBack, Send, VpnKey, Visibility, VisibilityOff, CheckCircle } from '@mui/icons-material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import axios from 'axios';

// Composant pour l'étape 1 - Email
const EmailStep = ({ email, setEmail, loading, onSubmit }: any) => (
  <form onSubmit={onSubmit}>
    <Stack spacing={3}>
      <TextField
        label="Adresse email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        fullWidth
        variant="outlined"
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Email color="action" />
            </InputAdornment>
          ),
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            borderRadius: 2,
          },
        }}
      />

      <Button
        type="submit"
        variant="contained"
        color="primary"
        size="large"
        fullWidth
        disabled={loading}
        startIcon={!loading && <Send />}
        sx={{
          py: 1.5,
          borderRadius: 2,
          textTransform: 'none',
          fontSize: '1rem',
          fontWeight: 600,
        }}
      >
        {loading ? (
          <CircularProgress size={24} color="inherit" />
        ) : (
          'Vérifier l\'email'
        )}
      </Button>
    </Stack>
  </form>
);

// Composant pour l'étape 2 - Mot de passe
const PasswordStep = ({ 
  password, setPassword, confirmPassword, setConfirmPassword,
  showPassword, setShowPassword, showConfirmPassword, setShowConfirmPassword,
  loading, onSubmit 
}: any) => (
  <form onSubmit={onSubmit}>
    <Stack spacing={3}>
      <TextField
        label="Nouveau mot de passe"
        type={showPassword ? 'text' : 'password'}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        fullWidth
        variant="outlined"
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <VpnKey color="action" />
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                onClick={() => setShowPassword(!showPassword)}
                edge="end"
              >
                {showPassword ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ),
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            borderRadius: 2,
          },
        }}
      />

      <TextField
        label="Confirmer le mot de passe"
        type={showConfirmPassword ? 'text' : 'password'}
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        fullWidth
        variant="outlined"
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <VpnKey color="action" />
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                edge="end"
              >
                {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ),
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            borderRadius: 2,
          },
        }}
      />

      <Button
        type="submit"
        variant="contained"
        color="primary"
        size="large"
        fullWidth
        disabled={loading}
        sx={{
          py: 1.5,
          borderRadius: 2,
          textTransform: 'none',
          fontSize: '1rem',
          fontWeight: 600,
        }}
      >
        {loading ? (
          <CircularProgress size={24} color="inherit" />
        ) : (
          'Modifier le mot de passe'
        )}
      </Button>
    </Stack>
  </form>
);

// Composant pour l'étape 3 - Succès
const SuccessStep = () => (
  <Box textAlign="center">
    <CheckCircle sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />
    <Typography variant="h6" color="success.main" gutterBottom>
      Mot de passe modifié !
    </Typography>
    <Typography variant="body2" color="text.secondary">
      Redirection vers la connexion...
    </Typography>
  </Box>
);

export default function ForgotPassword() {
  const navigate = useNavigate();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [step, setStep] = useState(1);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email) {
      setError('L\'email est requis');
      return;
    }
    
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Format d\'email invalide');
      return;
    }
    
    setLoading(true);
    setError('');

    try {
      await axios.post('http://localhost:5000/api/auth/forgot-password', {
        email: email
      });
      
      setError('');
      setMessage('Email vérifié ! Choisissez votre nouveau mot de passe.');
      setStep(2);
      console.log('✅ Email vérifié, passage à l\'étape mot de passe');
    } catch (error: any) {
      console.error('❌ Erreur vérification email:', error);
      const errorMessage = error.response?.data?.message || 'Une erreur est survenue';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!password) {
      setError('Le mot de passe est requis');
      return;
    }
    
    if (password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }
    
    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }
    
    setLoading(true);
    setError('');

    try {
      await axios.post('http://localhost:5000/api/auth/change-password-direct', {
        email: email,
        password: password
      });
      
      setStep(3);
      setMessage('Mot de passe modifié avec succès !');
      console.log('✅ Mot de passe modifié');
      
      setTimeout(() => {
        navigate('/connexion');
      }, 3000);
    } catch (error: any) {
      console.error('❌ Erreur modification mot de passe:', error);
      const errorMessage = error.response?.data?.message || 'Une erreur est survenue';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getTitle = () => {
    switch(step) {
      case 1: return 'Mot de passe oublié';
      case 2: return 'Nouveau mot de passe';
      case 3: return 'Succès !';
      default: return 'Mot de passe oublié';
    }
  };

  const getSubtitle = () => {
    switch(step) {
      case 1: return 'Entrez votre email pour vérifier votre identité';
      case 2: return 'Choisissez votre nouveau mot de passe';
      case 3: return 'Mot de passe modifié avec succès !';
      default: return '';
    }
  };

  return (
    <Fade in timeout={500}>
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          p: 2,
        }}
      >
        <Paper
          elevation={24}
          sx={{
            p: { xs: 3, sm: 4 },
            maxWidth: 450,
            width: '100%',
            borderRadius: 3,
            background: 'rgba(255, 255, 255, 0.98)',
            backdropFilter: 'blur(10px)',
          }}
        >
          <Box textAlign="center" mb={4}>
            <Box 
              component="img"
              src="/logo.png" 
              alt="Logo" 
              sx={{ 
                height: 60, 
                mb: 2,
                filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))'
              }} 
            />
            <Typography variant="h5" fontWeight={700} color="primary" gutterBottom>
              {getTitle()}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {getSubtitle()}
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          {message && (
            <Alert severity="success" sx={{ mb: 3 }}>
              {message}
            </Alert>
          )}

          {step === 1 && (
            <EmailStep
              email={email}
              setEmail={setEmail}
              loading={loading}
              onSubmit={handleEmailSubmit}
            />
          )}

          {step === 2 && (
            <PasswordStep
              password={password}
              setPassword={setPassword}
              confirmPassword={confirmPassword}
              setConfirmPassword={setConfirmPassword}
              showPassword={showPassword}
              setShowPassword={setShowPassword}
              showConfirmPassword={showConfirmPassword}
              setShowConfirmPassword={setShowConfirmPassword}
              loading={loading}
              onSubmit={handlePasswordSubmit}
            />
          )}

          {step === 3 && <SuccessStep />}

          <Box textAlign="center" mt={3}>
            <Link 
              component={RouterLink} 
              to="/connexion" 
              color="primary"
              underline="hover"
              sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}
            >
              <ArrowBack fontSize="small" />
              Retour à la connexion
            </Link>
          </Box>
        </Paper>
      </Box>
    </Fade>
  );
}