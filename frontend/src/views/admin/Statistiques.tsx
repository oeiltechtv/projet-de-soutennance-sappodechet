import { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Paper, 
  Grid, 
  Card, 
  CardContent, 
  CardHeader,
  Divider,
  TextField,
  MenuItem,
  useTheme,
  useMediaQuery,
  CircularProgress,
  Alert
} from '@mui/material';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import api from '../../api/client';

// Structure par défaut pour les statistiques
const DEFAULT_STATS = {
  general: {
    totalSignalements: 0,
    signalementsTraites: 0,
    signalementsEnCours: 0,
    signalementsEnAttente: 0,
    tauxResolution: 0,
    tempsResolutionMoyen: 0
  },
  periods: {
    thisWeek: 0,
    thisMonth: 0,
    thisYear: 0
  },
  evolutionMensuelle: [],
  repartitionParType: [],
  repartitionParQuartier: []
};

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export default function Statistiques() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [timeRange, setTimeRange] = useState('7days');
  const [stats, setStats] = useState(DEFAULT_STATS);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        setError('');
        
        // Appel API pour récupérer les vraies statistiques
        console.log('Tentative de récupération des statistiques...');
        const response = await api.get('/api/statistics');
        console.log('Réponse API statistiques:', response);
        console.log('Données statistiques reçues:', response.data);
        setStats(response.data);
        
      } catch (error: any) {
        console.error('Erreur lors de la récupération des statistiques:', error);
        setError(error.response?.data?.message || 'Erreur lors du chargement des statistiques');
        // En cas d'erreur, garder les données par défaut
        setStats(DEFAULT_STATS);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [timeRange]);

  const StatCard = ({ title, value, subtitle, color }: { title: string; value: string | number; subtitle: string; color: string }) => (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Typography color="textSecondary" gutterBottom>
          {title}
        </Typography>
        <Typography variant="h4" component="div" sx={{ color, fontWeight: 'bold' }}>
          {typeof value === 'number' ? value.toLocaleString() : value}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {subtitle}
        </Typography>
      </CardContent>
    </Card>
  );

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <Paper sx={{ p: 2 }} elevation={3}>
          <Typography variant="body2" color="text.primary">
            {`${label} : ${payload[0].value} signalements`}
          </Typography>
        </Paper>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3} flexWrap="wrap" gap={2}>
        <Typography variant="h5" component="h1">
          Tableau de bord statistique
        </Typography>
        <TextField
          select
          size="small"
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value)}
          variant="outlined"
          sx={{ minWidth: 150 }}
          disabled={loading}
        >
          <MenuItem value="7days">7 derniers jours</MenuItem>
          <MenuItem value="30days">30 derniers jours</MenuItem>
          <MenuItem value="90days">90 derniers jours</MenuItem>
          <MenuItem value="year">Cette année</MenuItem>
        </TextField>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Cartes de statistiques */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Signalements totaux" 
            value={stats.general?.totalSignalements || 0} 
            subtitle="Depuis le début"
            color={theme.palette.primary.main}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Traités" 
            value={stats.general?.signalementsTraites || 0} 
            subtitle={`${stats.general?.tauxResolution || 0}% du total`}
            color={theme.palette.success.main}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="En cours" 
            value={stats.general?.signalementsEnCours || 0} 
            subtitle="En cours de traitement"
            color={theme.palette.warning.main}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="En attente" 
            value={stats.general?.signalementsEnAttente || 0} 
            subtitle="En attente de prise en charge"
            color={theme.palette.error.main}
          />
        </Grid>
      </Grid>

      {/* Statistiques additionnelles */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={4}>
          <StatCard 
            title="Cette semaine" 
            value={stats.periods?.thisWeek || 0} 
            subtitle="Nouveaux signalements"
            color={theme.palette.info.main}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <StatCard 
            title="Ce mois" 
            value={stats.periods?.thisMonth || 0} 
            subtitle="Nouveaux signalements"
            color={theme.palette.info.main}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <StatCard 
            title="Temps moyen de résolution" 
            value={`${stats.general?.tempsResolutionMoyen || 0} jours`} 
            subtitle="Délai de traitement"
            color={theme.palette.secondary.main}
          />
        </Grid>
      </Grid>

      {/* Graphique d'évolution mensuelle */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Évolution des signalements
            </Typography>
            <Divider sx={{ mb: 3 }} />
            <Box height={350}>
              {stats.evolutionMensuelle && stats.evolutionMensuelle.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={stats.evolutionMensuelle}
                    margin={{
                      top: 5,
                      right: 30,
                      left: 20,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="mois" />
                    <YAxis />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Bar dataKey="signalements" name="Nombre de signalements" fill={theme.palette.primary.main} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <Box display="flex" justifyContent="center" alignItems="center" height="100%">
                  <Typography color="text.secondary">Aucune donnée disponible</Typography>
                </Box>
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Graphiques de répartition */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Répartition par type
            </Typography>
            <Divider sx={{ mb: 3 }} />
            <Box height={300}>
              {stats.repartitionParType && stats.repartitionParType.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.repartitionParType}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value.toFixed(1)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {stats.repartitionParType.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => [`${value.toFixed(1)}%`, 'Pourcentage']} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <Box display="flex" justifyContent="center" alignItems="center" height="100%">
                  <Typography color="text.secondary">Aucune donnée disponible</Typography>
                </Box>
              )}
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Répartition par quartier
            </Typography>
            <Divider sx={{ mb: 3 }} />
            <Box height={300}>
              {stats.repartitionParQuartier && stats.repartitionParQuartier.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    layout="vertical"
                    data={stats.repartitionParQuartier}
                    margin={{
                      top: 5,
                      right: 30,
                      left: 50,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="name" type="category" scale="band" width={80} />
                    <Tooltip formatter={(value: number) => [`${value.toFixed(1)}%`, 'Pourcentage']} />
                    <Legend />
                    <Bar dataKey="value" name="Pourcentage" fill={theme.palette.secondary.main} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <Box display="flex" justifyContent="center" alignItems="center" height="100%">
                  <Typography color="text.secondary">Aucune donnée disponible</Typography>
                </Box>
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
