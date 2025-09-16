import { useState } from 'react';
import { 
  Box, Paper, Typography, TextField, Button, Stack, Link,
  Alert, InputAdornment, IconButton, MenuItem
} from '@mui/material';
import { Visibility, VisibilityOff, Person, Email, Lock, Phone, LocationOn } from '@mui/icons-material';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Inscription() {
  const navigate = useNavigate();
  const { inscription } = useAuth();
  const [formData, setFormData] = useState({
    nomComplet: '',
    email: '',
    password: '',
    confirmPassword: '',
    telephone: '+224',
    adresse: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères');
      setLoading(false);
      return;
    }

    if (!formData.telephone.match(/^\+224\d{9}$/)) {
      setError('Le numéro de téléphone doit être au format +224XXXXXXXXX');
      setLoading(false);
      return;
    }

    try {
      await inscription(formData);
      setSuccess(true);
      setError('');
    } catch (error: any) {
      console.error('Erreur inscription:', error);
      
      // Gestion spécifique des erreurs
      if (error?.response?.status === 409) {
        setError('Cet email est déjà utilisé. Veuillez utiliser un autre email ou vous connecter avec ce compte existant.');
      } else if (error?.response?.status === 400) {
        setError('Veuillez vérifier les informations saisies.');
      } else if (error?.response?.data?.message) {
        setError(error.response.data.message);
      } else {
        setError('Erreur lors de l\'inscription. Veuillez réessayer.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;
    
    // S'assurer que ça commence par +224
    if (!value.startsWith('+224')) {
      value = '+224';
    }
    
    // Limiter à +224 + 9 chiffres
    if (value.length <= 13) {
      setFormData({ ...formData, telephone: value });
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        p: 2
      }}
    >
      <Paper
        elevation={24}
        sx={{
          p: 4,
          maxWidth: 500,
          width: '100%',
          borderRadius: 3,
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)'
        }}
      >
        <Box textAlign="center" mb={4}>
          <Typography variant="h4" fontWeight={700} color="primary" gutterBottom>
            SappoDéchet
          </Typography>
          <Typography variant="h6" color="text.secondary">
            Créer votre compte citoyen
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 3 }}>
            <Typography variant="body1" fontWeight={600}>
              ✅ Votre compte a été créé avec succès !
            </Typography>
            <Typography variant="body2" sx={{ mt: 1, mb: 2 }}>
              Votre compte est maintenant prêt. Choisissez une action ci-dessous :
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                color="success"
                onClick={() => navigate('/connexion')}
                sx={{
                  fontWeight: 600,
                  borderRadius: 2,
                  px: 3,
                  py: 1
                }}
              >
                Accéder à mon compte
              </Button>
              <Button
                variant="outlined"
                color="primary"
                onClick={() => {
                  setSuccess(false);
                  setFormData({
                    nomComplet: '',
                    email: '',
                    password: '',
                    confirmPassword: '',
                    telephone: '+224',
                    adresse: ''
                  });
                }}
                sx={{
                  fontWeight: 600,
                  borderRadius: 2,
                  px: 3,
                  py: 1
                }}
              >
                Créer un autre compte
              </Button>
            </Box>
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <Stack spacing={3}>
            <TextField
              label="Nom complet"
              value={formData.nomComplet}
              onChange={(e) => setFormData({ ...formData, nomComplet: e.target.value })}
              required
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Person color="action" />
                  </InputAdornment>
                )
              }}
            />

            <TextField
              label="Email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Email color="action" />
                  </InputAdornment>
                )
              }}
            />

            <TextField
              label="Téléphone"
              value={formData.telephone}
              onChange={handlePhoneChange}
              required
              fullWidth
              helperText="Format: +224XXXXXXXXX (9 chiffres après +224)"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Phone color="action" />
                  </InputAdornment>
                )
              }}
            />

            <TextField
              label="Adresse"
              value={formData.adresse}
              onChange={(e) => setFormData({ ...formData, adresse: e.target.value })}
              fullWidth
              multiline
              rows={2}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LocationOn color="action" />
                  </InputAdornment>
                )
              }}
            />

            <TextField
              label="Mot de passe"
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
              fullWidth
              helperText="Minimum 6 caractères"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock color="action" />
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
                )
              }}
            />

            <TextField
              label="Confirmer le mot de passe"
              type={showConfirmPassword ? 'text' : 'password'}
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              required
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock color="action" />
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
                )
              }}
            />

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loading || success}
              sx={{
                py: 1.5,
                fontSize: '1.1rem',
                fontWeight: 600,
                borderRadius: 2,
                background: success ? 'linear-gradient(45deg, #4caf50 30%, #66bb6a 90%)' : 'linear-gradient(45deg, #667eea 30%, #764ba2 90%)',
                '&:hover': {
                  background: success ? 'linear-gradient(45deg, #43a047 30%, #5cb85c 90%)' : 'linear-gradient(45deg, #5a6fd8 30%, #6a4190 90%)'
                }
              }}
            >
              {loading ? 'Création...' : success ? 'Compte créé !' : 'Créer mon compte'}
            </Button>
          </Stack>
        </form>

        <Box textAlign="center" mt={3}>
          <Typography variant="body2" color="text.secondary">
            Déjà un compte ?{' '}
            <Link component={RouterLink} to="/connexion" color="primary">
              Se connecter
            </Link>
          </Typography>
        </Box>

        <Box textAlign="center" mt={2}>
          <Link component={RouterLink} to="/" color="text.secondary" variant="body2">
            ← Retour à l'accueil
          </Link>
        </Box>
      </Paper>
    </Box>
  );
}
