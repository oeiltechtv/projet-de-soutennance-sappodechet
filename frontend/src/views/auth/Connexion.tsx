import { useState, useEffect } from 'react';
import { 
  Box, Paper, Typography, TextField, Button, Stack, Link,
  Alert, InputAdornment, IconButton, CircularProgress, Fade, useTheme
} from '@mui/material';
import { Visibility, VisibilityOff, Email, Lock, Login as LoginIcon, VpnKey } from '@mui/icons-material';
import { useNavigate, Link as RouterLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useErrorHandler } from '../../hooks/useErrorHandler';

export default function Connexion() {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { connexion, isAuthenticated, user } = useAuth();
  const { handleAuthError } = useErrorHandler();
  
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  
  const [formErrors, setFormErrors] = useState({
    email: '',
    password: ''
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isMounted, setIsMounted] = useState(false);

  // Effet pour l'animation de montée
  useEffect(() => {
    setIsMounted(true);
    // Si l'utilisateur est déjà connecté ET actif, on le redirige
    if (isAuthenticated && user && user.actif !== false) {
      redirectUser(user.role);
    }
  }, [isAuthenticated, user]);

  const validateForm = (): boolean => {
    let isValid = true;
    const newErrors = { email: '', password: '' };
    
    // Validation email
    if (!formData.email) {
      newErrors.email = 'L\'email est requis';
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Format d\'email invalide';
      isValid = false;
    }
    
    // Validation mot de passe
    if (!formData.password) {
      newErrors.password = 'Le mot de passe est requis';
      isValid = false;
    } else if (formData.password.length < 6) {
      newErrors.password = 'Le mot de passe doit contenir au moins 6 caractères';
      isValid = false;
    }
    
    setFormErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    setError('');

    try {
      const user = await connexion(formData.email, formData.password);
      if (user) {
        redirectUser(user.role);
      }
    } catch (error: any) {
      console.error('Erreur de connexion:', error);
      const errorMessage = handleAuthError(error);
      setError(errorMessage);
      
      // Effacer l'erreur après 5 secondes
      setTimeout(() => {
        setError('');
      }, 5000);
    } finally {
      setLoading(false);
    }
  };
  
  const redirectUser = (role: string) => {
    // Récupérer la page d'origine ou utiliser la page par défaut selon le rôle
    const from = location.state?.from?.pathname || '/';
    const publicPaths = ['/connexion', '/inscription', '/', '/mot-de-passe-oublie'];
    
    let redirectTo = from;
    
    // Si la page d'origine est une page publique ou n'est pas autorisée, on redirige selon le rôle
    if (publicPaths.includes(from) || from === '/') {
      switch (role) {
        case 'admin':
          redirectTo = '/admin';
          break;
        case 'agent':
          redirectTo = '/espace-agent/signalements';
          break;
        case 'citoyen':
        default:
          redirectTo = '/espace-citoyen/tableau-de-bord';
      }
    }
    
    console.log(`Redirection utilisateur ${role} vers:`, redirectTo);
    
    // Utiliser setTimeout pour éviter les conflits de rendu
    setTimeout(() => {
      navigate(redirectTo, { replace: true });
    }, 100);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Effacer l'erreur du champ quand l'utilisateur commence à taper
    if (formErrors[name as keyof typeof formErrors]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
    
    // Effacer les erreurs générales
    if (error) {
      setError('');
    }
  };

  return (
    <Fade in={isMounted} timeout={500}>
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          p: 2,
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'url("/background-pattern.png")',
            opacity: 0.1,
            zIndex: 0,
          }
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
            position: 'relative',
            zIndex: 1,
            boxShadow: theme.shadows[10],
            transform: isMounted ? 'translateY(0)' : 'translateY(20px)',
            opacity: isMounted ? 1 : 0,
            transition: 'all 0.5s ease-out',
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
              Connexion
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Entrez vos identifiants pour accéder à votre compte
            </Typography>
          </Box>

          {error && (
            <Fade in={!!error}>
              <Alert 
                severity="error" 
                sx={{ 
                  mb: 3,
                  animation: 'shake 0.5s',
                  '@keyframes shake': {
                    '0%, 100%': { transform: 'translateX(0)' },
                    '25%': { transform: 'translateX(-5px)' },
                    '75%': { transform: 'translateX(5px)' },
                  }
                }}
              >
                {error}
              </Alert>
            </Fade>
          )}

          <form onSubmit={handleSubmit}>
            <Stack spacing={3}>
              <TextField
                label="Adresse email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                error={!!formErrors.email}
                helperText={formErrors.email}
                fullWidth
                variant="outlined"
                size="medium"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Email color={formErrors.email ? 'error' : 'action'} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    '&.Mui-focused fieldset': {
                      borderColor: theme.palette.primary.main,
                    },
                  },
                }}
              />

              <TextField
                label="Mot de passe"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={handleInputChange}
                error={!!formErrors.password}
                helperText={formErrors.password}
                fullWidth
                variant="outlined"
                size="medium"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <VpnKey color={formErrors.password ? 'error' : 'action'} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                        size="large"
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

              <Box sx={{ textAlign: 'right', mt: -1 }}>
                <Link 
                  component={RouterLink} 
                  to="/mot-de-passe-oublie" 
                  variant="body2"
                  color="primary"
                  underline="hover"
                >
                  Mot de passe oublié ?
                </Link>
              </Box>

              <Button
                type="submit"
                variant="contained"
                color="primary"
                size="large"
                fullWidth
                disabled={loading}
                startIcon={!loading && <LoginIcon />}
                sx={{
                  py: 1.5,
                  borderRadius: 2,
                  textTransform: 'none',
                  fontSize: '1rem',
                  fontWeight: 600,
                  boxShadow: theme.shadows[2],
                  '&:hover': {
                    boxShadow: theme.shadows[4],
                    transform: 'translateY(-1px)',
                  },
                  transition: 'all 0.2s',
                }}
              >
                {loading ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  'Se connecter'
                )}
              </Button>

              <Box textAlign="center" mt={1}>
                <Typography variant="body2" color="text.secondary">
                  Vous n'avez pas de compte ?{' '}
                  <Link 
                    component={RouterLink} 
                    to="/inscription" 
                    color="primary"
                    fontWeight={600}
                    underline="hover"
                  >
                    S'inscrire
                  </Link>
                </Typography>
              </Box>
            </Stack>
          </form>
        </Paper>
      </Box>
    </Fade>
  );
}
