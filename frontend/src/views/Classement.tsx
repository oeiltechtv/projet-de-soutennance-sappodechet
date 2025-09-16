import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Avatar,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  LinearProgress,
  Tabs,
  Tab,
  CircularProgress,
  Alert
} from '@mui/material';
import {
  EmojiEvents as TrophyIcon,
  Stars as StarsIcon,
  TrendingUp as TrendingUpIcon,
  LocationOn as LocationIcon
} from '@mui/icons-material';
import api from '../api/client';

interface User {
  _id: string;
  nomComplet: string;
  points: number;
  quartier?: string;
  createdAt: string;
  rank: number;
  badge?: string;
}

interface QuarterRanking {
  _id: string;
  totalPoints: number;
  userCount: number;
  avgPoints: number;
  rank: number;
  badge?: string;
}

interface QuarterStats {
  _id: string;
  totalReports: number;
  resolvedReports: number;
  resolutionRate: number;
}

interface RankingData {
  topUsers: User[];
  quarterRanking: QuarterRanking[];
  quarterStats: QuarterStats[];
  stats: {
    totalUsers: number;
    totalPoints: number;
    avgPointsPerUser: number;
  };
}

const Classement: React.FC = () => {
  const [data, setData] = useState<RankingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tabValue, setTabValue] = useState(0);

  const loadRankingData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.get('/api/users/ranking');
      console.log('=== DONNÉES REÇUES ===');
      console.log('Response complet:', response.data);
      console.log('quarterRanking:', response.data.data?.quarterRanking);
      console.log('quarterRanking length:', response.data.data?.quarterRanking?.length);
      console.log('quarterStats:', response.data.data?.quarterStats);
      console.log('=========================');
      setData(response.data.data);
    } catch (error) {
      console.error('Erreur chargement classement:', error);
      setError('Impossible de charger le classement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRankingData();
  }, []);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1: return '#FFD700'; // Or
      case 2: return '#C0C0C0'; // Argent
      case 3: return '#CD7F32'; // Bronze
      default: return '#e0e0e0';
    }
  };

  const getProgressColor = (rate: number) => {
    if (rate >= 80) return 'success';
    if (rate >= 60) return 'warning';
    return 'error';
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Box textAlign="center">
          <CircularProgress />
          <Typography variant="body2" sx={{ mt: 2 }}>
            Chargement du classement...
          </Typography>
        </Box>
      </Box>
    );
  }

  if (error || !data) {
    return (
      <Box p={3}>
        <Alert severity="error">
          {error || 'Erreur lors du chargement des données'}
        </Alert>
      </Box>
    );
  }

  return (
    <Box p={3}>
      <Typography variant="h4" fontWeight="bold" gutterBottom sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: 2 
      }}>
        <TrophyIcon sx={{ fontSize: 40, color: 'primary.main' }} />
        Classement & Gamification
      </Typography>

      {/* Statistiques globales */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" gap={2}>
                <Avatar sx={{ bgcolor: 'primary.main' }}>
                  <StarsIcon />
                </Avatar>
                <Box>
                  <Typography variant="h4" fontWeight="bold">
                    {data.stats.totalPoints.toLocaleString()}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Points totaux
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" gap={2}>
                <Avatar sx={{ bgcolor: 'success.main' }}>
                  <TrendingUpIcon />
                </Avatar>
                <Box>
                  <Typography variant="h4" fontWeight="bold">
                    {data.stats.totalUsers}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Citoyens actifs
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" gap={2}>
                <Avatar sx={{ bgcolor: 'info.main' }}>
                  <LocationIcon />
                </Avatar>
                <Box>
                  <Typography variant="h4" fontWeight="bold">
                    {Math.round(data.stats.avgPointsPerUser)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Points moyens/citoyen
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Onglets */}
      <Paper sx={{ mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange} variant="fullWidth">
          <Tab label="🏆 Top Citoyens" />
          <Tab label="🏘️ Classement Quartiers" />
          <Tab label="📊 Quartiers les plus propres" />
        </Tabs>
      </Paper>

      {/* Contenu des onglets */}
      {tabValue === 0 && (
        <Paper>
          <Box p={3}>
            <Typography variant="h6" gutterBottom>
              🥇 Top 10 des citoyens les plus engagés
            </Typography>
            
            {/* Podium */}
            <Grid container spacing={2} sx={{ mb: 4 }}>
              {data.topUsers.slice(0, 3).map((user, index) => (
                <Grid item xs={12} md={4} key={user._id}>
                  <Card 
                    sx={{ 
                      textAlign: 'center',
                      border: `3px solid ${getRankColor(user.rank)}`,
                      position: 'relative',
                      '&::before': user.rank <= 3 ? {
                        content: `"${user.badge}"`,
                        position: 'absolute',
                        top: -15,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        fontSize: '2rem',
                        background: 'white',
                        padding: '0 8px',
                        borderRadius: '50%'
                      } : {}
                    }}
                  >
                    <CardContent>
                      <Avatar 
                        sx={{ 
                          width: 80, 
                          height: 80, 
                          mx: 'auto', 
                          mb: 2,
                          bgcolor: getRankColor(user.rank),
                          color: 'white',
                          fontSize: '2rem',
                          fontWeight: 'bold'
                        }}
                      >
                        {user.rank}
                      </Avatar>
                      <Typography variant="h6" fontWeight="bold">
                        {user.nomComplet}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        {user.quartier || 'Quartier non spécifié'}
                      </Typography>
                      <Chip 
                        label={`${user.points} points`}
                        color="primary"
                        size="large"
                        sx={{ mt: 1 }}
                      />
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {/* Tableau complet */}
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Rang</TableCell>
                    <TableCell>Citoyen</TableCell>
                    <TableCell>Quartier</TableCell>
                    <TableCell align="right">Points</TableCell>
                    <TableCell align="center">Badge</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data.topUsers.map((user) => (
                    <TableRow key={user._id}>
                      <TableCell>
                        <Chip 
                          label={user.rank}
                          size="small"
                          sx={{ 
                            bgcolor: getRankColor(user.rank),
                            color: user.rank <= 3 ? 'white' : 'black'
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography fontWeight={user.rank <= 3 ? 'bold' : 'normal'}>
                          {user.nomComplet}
                        </Typography>
                      </TableCell>
                      <TableCell>{user.quartier || 'Non renseigné'}</TableCell>
                      <TableCell align="right">
                        <Typography fontWeight="bold" color="primary.main">
                          {user.points}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography fontSize="1.5rem">
                          {user.badge || ''}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        </Paper>
      )}

      {tabValue === 1 && (
        <Paper>
          <Box p={3}>
            <Typography variant="h6" gutterBottom>
              🏘️ Classement des quartiers par points
            </Typography>
            
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Rang</TableCell>
                    <TableCell>Quartier</TableCell>
                    <TableCell align="right">Points totaux</TableCell>
                    <TableCell align="right">Citoyens actifs</TableCell>
                    <TableCell align="right">Moyenne/citoyen</TableCell>
                    <TableCell align="center">Badge</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data?.quarterStats && Array.isArray(data.quarterStats) && data.quarterStats.length > 0 ? (
                    data.quarterStats
                      .filter(quarter => quarter && quarter._id)
                      .sort((a, b) => (b?.totalReports || 0) - (a?.totalReports || 0))
                      .map((quarter, index) => (
                        <TableRow key={quarter._id || index}>
                          <TableCell>
                            <Chip 
                              label={index + 1}
                              size="small"
                              sx={{ 
                                bgcolor: getRankColor(index + 1),
                                color: index < 3 ? 'white' : 'black'
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <Typography fontWeight={index < 3 ? 'bold' : 'normal'}>
                              {quarter._id || 'Quartier inconnu'}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Typography fontWeight="bold" color="primary.main">
                              {(quarter.totalReports || 0) * 10}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">{quarter.totalReports || 0}</TableCell>
                          <TableCell align="right">
                            10
                          </TableCell>
                          <TableCell align="center">
                            <Typography fontSize="1.5rem">
                              {index === 0 ? '🏆' : index === 1 ? '🥈' : index === 2 ? '🥉' : ''}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} align="center">
                        <Typography color="text.secondary" sx={{ py: 4 }}>
                          Aucun quartier trouvé dans les signalements.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        </Paper>
      )}

      {tabValue === 2 && (
        <Paper>
          <Box p={3}>
            <Typography variant="h6" gutterBottom>
              📊 Quartiers les plus propres (taux de résolution)
            </Typography>
            
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Quartier</TableCell>
                    <TableCell align="right">Signalements totaux</TableCell>
                    <TableCell align="right">Résolus</TableCell>
                    <TableCell>Taux de résolution</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data?.quarterStats && Array.isArray(data.quarterStats) ? (
                    data.quarterStats
                      .filter(quarter => quarter && quarter._id)
                      .map((quarter) => (
                        <TableRow key={quarter._id}>
                          <TableCell>
                            <Typography fontWeight="bold">
                              {quarter._id || 'Quartier inconnu'}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">{quarter.totalReports || 0}</TableCell>
                          <TableCell align="right">{quarter.resolvedReports || 0}</TableCell>
                          <TableCell>
                            <Box display="flex" alignItems="center" gap={2}>
                              <LinearProgress
                                variant="determinate"
                                value={quarter.resolutionRate || 0}
                                color={getProgressColor(quarter.resolutionRate || 0)}
                                sx={{ flexGrow: 1, height: 8, borderRadius: 4 }}
                              />
                              <Typography variant="body2" fontWeight="bold">
                                {Math.round(quarter.resolutionRate || 0)}%
                              </Typography>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} align="center">
                        <Typography color="text.secondary" sx={{ py: 4 }}>
                          Aucune donnée disponible.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        </Paper>
      )}
    </Box>
  );
};

export default Classement;
