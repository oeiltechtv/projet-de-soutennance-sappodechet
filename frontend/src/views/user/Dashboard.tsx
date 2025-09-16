import { Box, Typography, Grid, Card, CardContent, Button, Stack } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AddIcon from '@mui/icons-material/Add';
import ListIcon from '@mui/icons-material/List';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <Box p={2}>
      <Typography variant="h4" fontWeight={700} mb={3}>
        Bienvenue, {user?.nomComplet} !
      </Typography>
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Stack spacing={2} alignItems="center" textAlign="center">
                <AddIcon sx={{ fontSize: 48, color: 'primary.main' }} />
                <Typography variant="h6">Nouveau signalement</Typography>
                <Typography color="text.secondary" variant="body2">
                  Signaler un problème de déchets dans votre quartier
                </Typography>
                <Button 
                  variant="contained" 
                  fullWidth
                  // CORRECTION : Chemin corrigé
                  onClick={() => navigate('/espace-citoyen/nouveau-signalement')}
                >
                  Créer un signalement
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Stack spacing={2} alignItems="center" textAlign="center">
                <ListIcon sx={{ fontSize: 48, color: 'secondary.main' }} />
                <Typography variant="h6">Mes signalements</Typography>
                <Typography color="text.secondary" variant="body2">
                  Suivre l'état de vos signalements
                </Typography>
                <Button 
                  variant="outlined" 
                  fullWidth
                  // CORRECTION : Chemin corrigé
                  onClick={() => navigate('/espace-citoyen/mes-signalements')}
                >
                  Voir mes signalements
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Stack spacing={2} alignItems="center" textAlign="center">
                <CalendarMonthIcon sx={{ fontSize: 48, color: 'success.main' }} />
                <Typography variant="h6">Plannings de collecte</Typography>
                <Typography color="text.secondary" variant="body2">
                  Consulter les dates de collecte dans votre quartier
                </Typography>
                <Button 
                  variant="outlined" 
                  fullWidth
                  onClick={() => navigate('/plannings')}
                >
                  Voir les plannings
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {user?.role === 'agent' && (
        <Box mt={4}>
          <Typography variant="h5" fontWeight={700} mb={2}>
            Actions Agent
          </Typography>
          <Button 
            variant="contained" 
            // CORRECTION : Chemin corrigé
            onClick={() => navigate('/espace-agent/signalements')}
            startIcon={<ListIcon />}
          >
            Gérer les signalements
          </Button>
        </Box>
      )}

      {user?.role === 'admin' && (
        <Box mt={4}>
          <Typography variant="h5" fontWeight={700} mb={2}>
            Actions Administrateur
          </Typography>
          <Button 
            variant="contained" 
            // CORRECTION : Chemin corrigé
            onClick={() => navigate('/admin')}
            startIcon={<ListIcon />}
            sx={{ mr: 2 }}
          >
            Tableau de bord admin
          </Button>
        </Box>
      )}
    </Box>
  );
}