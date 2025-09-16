import { Box, Typography, Grid, Paper, Stack, Button, Card, CardContent } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import PeopleIcon from '@mui/icons-material/People';
import ReportIcon from '@mui/icons-material/Report';
import BarChartIcon from '@mui/icons-material/BarChart';
import SettingsIcon from '@mui/icons-material/Settings';
import MapIcon from '@mui/icons-material/Map';
import SafeHeatMap from '../../components/SafeHeatMap';

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const cards = [
    {
      title: 'Gestion des utilisateurs',
      description: 'Gérez les comptes des citoyens et des agents',
      icon: <PeopleIcon sx={{ fontSize: 40, color: 'primary.main' }} />,
      path: '/admin/utilisateurs',
      color: 'primary.light'
    },
    {
      title: 'Signalements',
      description: 'Consultez et gérez tous les signalements',
      icon: <ReportIcon sx={{ fontSize: 40, color: 'secondary.main' }} />,
      path: '/admin/signalements',
      color: 'secondary.light'
    },
    {
      title: 'Statistiques',
      description: 'Visualisez les statistiques des signalements',
      icon: <BarChartIcon sx={{ fontSize: 40, color: 'success.main' }} />,
      path: '/admin/statistiques',
      color: 'success.light'
    },
    {
      title: 'Paramètres',
      description: 'Configurez les paramètres de la plateforme',
      icon: <SettingsIcon sx={{ fontSize: 40, color: 'warning.main' }} />,
      path: '/admin/parametres',
      color: 'warning.light'
    }
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Tableau de bord administrateur
      </Typography>
      
      <Typography variant="subtitle1" color="text.secondary" mb={4}>
        Bonjour {user?.nomComplet}, bienvenue dans votre espace d'administration
      </Typography>

      {/* Carte de chaleur */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <SafeHeatMap height="400px" />
          </Paper>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {cards.map((card, index) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={index}>
            <Card 
              elevation={2}
              sx={{ 
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                transition: 'transform 0.3s, box-shadow 0.3s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 3
                }
              }}
            >
              <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                <Box 
                  sx={{ 
                    width: 80, 
                    height: 80, 
                    borderRadius: '50%', 
                    bgcolor: card.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: 2
                  }}
                >
                  {card.icon}
                </Box>
                <Typography variant="h6" component="h2" gutterBottom>
                  {card.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" mb={2}>
                  {card.description}
                </Typography>
                <Button 
                  variant="outlined" 
                  onClick={() => navigate(card.path)}
                  sx={{ mt: 'auto' }}
                >
                  Accéder
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
