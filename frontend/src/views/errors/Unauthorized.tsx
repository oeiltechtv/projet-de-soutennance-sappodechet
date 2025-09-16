import { Button, Container, Typography, Box, Paper, useTheme } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { useAuth } from '../../context/AuthContext';

/**
 * Composant affiché lorsqu'un utilisateur tente d'accéder à une ressource non autorisée
 */
const Unauthorized = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const { user, deconnexion } = useAuth();
  
  // Récupérer les détails de l'erreur depuis l'état de l'emplacement
  const errorMessage = location.state?.error || 'Accès non autorisé';
  const errorDescription = location.state?.errorDescription || 
    'Vous n\'avez pas les autorisations nécessaires pour accéder à cette page.';
  
  // Déterminer le rôle de l'utilisateur pour la redirection
  const getDefaultRoute = () => {
    if (!user) return '/';
    
    switch (user.role) {
      case 'admin':
        return '/admin';
      case 'agent':
        return '/agent';
      case 'citoyen':
        return '/mes-signalements';
      default:
        return '/';
    }
  };
  
  const handleGoBack = () => {
    // Si l'utilisateur vient d'une page spécifique, y retourner
    if (location.state?.from) {
      navigate(-1);
    } else {
      // Sinon, aller à la page par défaut selon le rôle
      navigate(getDefaultRoute());
    }
  };
  
  const handleLogout = () => {
    deconnexion();
  };
  
  return (
    <Container component="main" maxWidth="md" sx={{ mt: 8, mb: 4 }}>
      <Paper 
        elevation={3} 
        sx={{ 
          p: 4, 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center',
          textAlign: 'center',
          borderRadius: 2,
          backgroundColor: theme.palette.background.paper,
        }}
      >
        <Box
          sx={{
            backgroundColor: theme.palette.error.light,
            borderRadius: '50%',
            width: 80,
            height: 80,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mb: 3,
            color: theme.palette.error.contrastText,
          }}
        >
          <LockOutlinedIcon sx={{ fontSize: 48 }} />
        </Box>
        
        <Typography 
          component="h1" 
          variant="h4" 
          color="error" 
          gutterBottom
          sx={{ fontWeight: 'bold' }}
        >
          {errorMessage}
        </Typography>
        
        <Typography 
          variant="body1" 
          color="textSecondary" 
          paragraph
          sx={{ mb: 4, maxWidth: '80%' }}
        >
          {errorDescription}
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 2, mt: 2, flexWrap: 'wrap', justifyContent: 'center' }}>
          {/* Bouton pour retourner en arrière */}
          <Button
            variant="outlined"
            onClick={handleGoBack}
            sx={{ minWidth: 180 }}
          >
            Retour à la page précédente
          </Button>
          
          {/* Bouton pour aller à la page d'accueil */}
          <Button
            variant="contained"
            onClick={() => navigate('/')}
            sx={{ minWidth: 180 }}
          >
            Page d'accueil
          </Button>
          
          {/* Bouton de déconnexion si l'utilisateur est connecté */}
          {user && (
            <Button
              variant="outlined"
              color="error"
              onClick={handleLogout}
              sx={{ minWidth: 180 }}
            >
              Se déconnecter
            </Button>
          )}
        </Box>
        
        {/* Informations de débogage en mode développement */}
        {process.env.NODE_ENV === 'development' && (
          <Box 
            component="details" 
            sx={{ 
              mt: 4, 
              p: 2, 
              backgroundColor: theme.palette.grey[100],
              borderRadius: 1,
              textAlign: 'left',
              width: '100%',
              maxWidth: 600,
            }}
          >
            <summary style={{ cursor: 'pointer', fontWeight: 'bold', marginBottom: 8 }}>
              Détails techniques (développement uniquement)
            </summary>
            <pre style={{ 
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              fontSize: '0.8rem',
              margin: 0,
              color: theme.palette.text.secondary,
            }}>
              {JSON.stringify({
                path: location.pathname,
                user: user ? {
                  id: user._id,
                  role: user.role,
                  email: user.email,
                } : 'Non connecté',
                timestamp: new Date().toISOString(),
              }, null, 2)}
            </pre>
          </Box>
        )}
      </Paper>
    </Container>
  );
};

export default Unauthorized;
