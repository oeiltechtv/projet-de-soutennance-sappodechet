import { useState } from 'react';
import { Button, Container, Stack, TextField, Typography, Paper, Alert, Box } from '@mui/material';
import { useAuth } from '../../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const [nomComplet, setNomComplet] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [quartier, setQuartier] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await register({ nomComplet, email, password, quartier });
      setSuccess(true);
      setError(null);
    } catch (err: any) {
      console.error('Erreur inscription:', err);
      
      // Gestion spécifique des erreurs
      if (err?.response?.status === 409) {
        setError('Cet email est déjà utilisé. Veuillez utiliser un autre email ou vous connecter.');
      } else if (err?.response?.status === 400) {
        setError('Veuillez vérifier les informations saisies.');
      } else if (err?.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('Erreur d\'inscription. Veuillez réessayer.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h5" fontWeight={700} mb={2}>Inscription</Typography>
        
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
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
                onClick={() => window.location.href = '/connexion'}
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
                  setNomComplet('');
                  setEmail('');
                  setPassword('');
                  setQuartier('');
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

        <form onSubmit={onSubmit}>
          <Stack spacing={2}>
            <TextField label="Nom complet" value={nomComplet} onChange={(e) => setNomComplet(e.target.value)} required />
            <TextField label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <TextField label="Quartier" value={quartier} onChange={(e) => setQuartier(e.target.value)} helperText="Ex: Bambeto, Kaloum, Matam..." />
            <TextField label="Mot de passe" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <Button type="submit" variant="contained" disabled={loading || success}>
              {loading ? 'Création...' : success ? 'Compte créé !' : 'Créer mon compte'}
            </Button>
          </Stack>
        </form>
      </Paper>
    </Container>
  );
}
