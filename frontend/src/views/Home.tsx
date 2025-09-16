import React from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Avatar,
  Stack,
  Paper,
  Chip,
  Rating,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  ReportProblem,
  Schedule,
  LocalShipping,
  BarChart,
  Shield,
  RecyclingOutlined,
  CleanHands,
  Groups,
  ArrowForward,
  CheckCircle,
  Star
} from '@mui/icons-material';
import { Link } from 'react-router-dom';

const features = [
  {
    icon: <ReportProblem />,
    title: 'Signalement facile',
    description: 'Signalez rapidement les déchets dans votre quartier avec géolocalisation automatique'
  },
  {
    icon: <Schedule />,
    title: 'Planning de collecte',
    description: 'Consultez les horaires de passage des camions de collecte dans votre zone'
  },
  {
    icon: <LocalShipping />,
    title: 'Suivi des signalements',
    description: 'Suivez en temps réel le traitement de vos signalements par les équipes'
  },
  {
    icon: <BarChart />,
    title: 'Sensibilisation & conseils',
    description: 'Apprenez les bonnes pratiques de tri et de gestion des déchets'
  }
];

const whyChooseUs = [
  {
    icon: <ReportProblem />,
    title: 'Signalement rapide',
    description: 'Signalez les problèmes de déchets dans votre quartier en quelques clics avec photos'
  },
  {
    icon: <LocalShipping />,
    title: 'Suivi en temps réel',
    description: 'Suivez l\'état de vos signalisations et les plannings de collecte'
  },
  {
    icon: <Shield />,
    title: 'Sécurisé et fiable',
    description: 'Vos données sont protégées et gérées par des professionnels'
  },
  {
    icon: <BarChart />,
    title: 'Statistiques détaillées',
    description: 'Visualisez l\'impact de vos actions sur la propreté de la ville'
  }
];

const testimonials = [
  {
    name: 'Aminata Diallo',
    role: 'Résidente de Tata',
    avatar: '/api/placeholder/64/64',
    rating: 5,
    comment: 'Grâce à SappoDéchet, notre quartier est devenu beaucoup plus propre. L\'application est très facile à utiliser !'
  },
  {
    name: 'Mamadou Bah',
    role: 'Commerçant',
    avatar: '/api/placeholder/64/64',
    rating: 5,
    comment: 'Je peux maintenant signaler les problèmes de déchets devant mon magasin. L\'équipe intervient rapidement.'
  },
  {
    name: 'Fatoumata Camara',
    role: 'Étudiante',
    avatar: '/api/placeholder/64/64',
    rating: 4,
    comment: 'Une excellente initiative pour notre ville. Les conseils de tri m\'ont beaucoup aidée à mieux gérer mes déchets.'
  }
];

const beforeAfterImages = [
  {
    before: '/api/placeholder/300/200',
    after: '/api/placeholder/300/200',
    location: 'Quartier Tata',
    description: 'Nettoyage d\'un dépôt sauvage'
  },
  {
    before: '/api/placeholder/300/200',
    after: '/api/placeholder/300/200',
    location: 'Centre-ville',
    description: 'Amélioration de la collecte'
  },
  {
    before: '/api/placeholder/300/200',
    after: '/api/placeholder/300/200',
    location: 'Marché central',
    description: 'Installation de nouvelles poubelles'
  }
];

export default function Home() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  return (
    <Box>
      {/* Hero Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
          py: { xs: 8, md: 12 },
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={6}>
              <Stack spacing={3}>
                <Chip
                  icon={<Eco />}
                  label="🌍 Pour une ville plus propre"
                  sx={{
                    bgcolor: 'primary.main',
                    color: 'white',
                    fontWeight: 600,
                    alignSelf: 'flex-start'
                  }}
                />
                
                <Typography
                  variant="h1"
                  sx={{
                    fontSize: { xs: '2.5rem', md: '3.5rem' },
                    fontWeight: 800,
                    background: 'linear-gradient(45deg, #22c55e, #16a34a)',
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    lineHeight: 1.1
                  }}
                >
                  Ensemble, gardons Labé propre
                </Typography>
                
                <Typography
                  variant="h5"
                  color="text.secondary"
                  sx={{ fontSize: { xs: '1.1rem', md: '1.3rem' }, lineHeight: 1.6 }}
                >
                  Signalez les déchets dans votre quartier et contribuez à une ville plus saine. 
                  Rejoignez la communauté citoyenne de Labé pour un environnement plus propre.
                </Typography>
                
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 4 }}>
                  <Button
                    component={Link}
                    to="/signaler"
                    variant="contained"
                    size="large"
                    startIcon={<ReportProblem />}
                    sx={{
                      py: 2,
                      px: 4,
                      fontSize: '1.1rem',
                      background: 'linear-gradient(45deg, #22c55e, #16a34a)',
                      '&:hover': {
                        background: 'linear-gradient(45deg, #16a34a, #15803d)',
                        transform: 'translateY(-2px)'
                      },
                      transition: 'all 0.3s ease'
                    }}
                  >
                    Faire un signalement
                  </Button>
                  
                  <Button
                    component={Link}
                    to="/sensibilisation"
                    variant="outlined"
                    size="large"
                    endIcon={<ArrowForward />}
                    sx={{
                      py: 2,
                      px: 4,
                      fontSize: '1.1rem',
                      borderWidth: 2,
                      '&:hover': {
                        borderWidth: 2,
                        transform: 'translateY(-2px)'
                      },
                      transition: 'all 0.3s ease'
                    }}
                  >
                    En savoir plus
                  </Button>
                </Stack>
              </Stack>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Box
                sx={{
                  position: 'relative',
                  textAlign: 'center'
                }}
              >
                <Box
                  component="img"
                  src="/api/placeholder/500/400"
                  alt="Ville propre de Labé"
                  sx={{
                    width: '100%',
                    height: 'auto',
                    borderRadius: 4,
                    boxShadow: '0 20px 40px rgba(0,0,0,0.1)'
                  }}
                />
                <Box
                  sx={{
                    position: 'absolute',
                    top: -20,
                    right: -20,
                    bgcolor: 'primary.main',
                    color: 'white',
                    p: 2,
                    borderRadius: '50%',
                    animation: 'pulse 2s infinite'
                  }}
                >
                  <RecyclingOutlined fontSize="large" />
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ py: { xs: 10, md: 12 } }}>
        <Box textAlign="center" mb={{ xs: 8, md: 10 }}>
          <Typography variant="h2" gutterBottom fontWeight={700}>
            Comment ça marche ?
          </Typography>
          <Typography variant="h6" color="text.secondary" maxWidth="600px" mx="auto">
            Découvrez nos fonctionnalités pour maintenir la propreté de Labé
          </Typography>
        </Box>
        
        <Grid container spacing={{ xs: 4, md: 6 }}>
          {features.map((feature, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Card
                sx={{
                  height: '100%',
                  textAlign: 'center',
                  p: { xs: 3, md: 4 },
                  border: '1px solid',
                  borderColor: 'grey.200',
                  borderRadius: 3,
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: '0 12px 24px rgba(0,0,0,0.1)',
                    borderColor: 'primary.main'
                  },
                  transition: 'all 0.3s ease'
                }}
              >
                <Avatar
                  sx={{
                    bgcolor: 'primary.main',
                    width: { xs: 56, md: 64 },
                    height: { xs: 56, md: 64 },
                    mx: 'auto',
                    mb: 3
                  }}
                >
                  {feature.icon}
                </Avatar>
                <Typography variant="h6" gutterBottom fontWeight={600} sx={{ mb: 2 }}>
                  {feature.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                  {feature.description}
                </Typography>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Why Choose Us Section */}
      <Box sx={{ bgcolor: 'white', py: { xs: 12, md: 14 } }}>
        <Container maxWidth="lg">
          <Box textAlign="center" mb={{ xs: 8, md: 10 }}>
            <Typography variant="h2" gutterBottom fontWeight={700}>
              Pourquoi choisir SappoDéchet ?
            </Typography>
            <Typography variant="h6" color="text.secondary" maxWidth="700px" mx="auto">
              Découvrez les avantages qui font de SappoDéchet la solution de référence pour la gestion des déchets à Labé
            </Typography>
          </Box>
          
          <Grid container spacing={{ xs: 6, md: 8 }}>
            {whyChooseUs.map((advantage, index) => (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Card
                  sx={{
                    height: '100%',
                    textAlign: 'center',
                    p: { xs: 4, md: 5 },
                    m: { xs: 1, md: 2 },
                    border: '2px solid',
                    borderColor: 'primary.light',
                    borderRadius: 4,
                    bgcolor: 'primary.light',
                    color: 'primary.contrastText',
                    '&:hover': {
                      transform: 'translateY(-12px)',
                      boxShadow: '0 16px 32px rgba(34, 197, 94, 0.2)',
                      borderColor: 'primary.main',
                      bgcolor: 'primary.main'
                    },
                    transition: 'all 0.4s ease'
                  }}
                >
                  <Avatar
                    sx={{
                      bgcolor: 'white',
                      color: 'primary.main',
                      width: { xs: 64, md: 72 },
                      height: { xs: 64, md: 72 },
                      mx: 'auto',
                      mb: 3,
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                    }}
                  >
                    {advantage.icon}
                  </Avatar>
                  <Typography variant="h6" gutterBottom fontWeight={700} sx={{ mb: 2, color: 'white' }}>
                    {advantage.title}
                  </Typography>
                  <Typography variant="body2" sx={{ lineHeight: 1.6, color: 'rgba(255,255,255,0.9)' }}>
                    {advantage.description}
                  </Typography>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Sensibilisation Section */}
      <Box sx={{ bgcolor: 'grey.50', py: { xs: 14, md: 16 }, mt: { xs: 6, md: 8 } }}>
        <Container maxWidth="lg">
          <Grid container spacing={{ xs: 6, md: 8 }} alignItems="center">
            <Grid item xs={12} md={6}>
              <Box
                component="img"
                src="/api/placeholder/500/350"
                alt="Sensibilisation environnementale"
                sx={{
                  width: '100%',
                  height: 'auto',
                  borderRadius: 3,
                  boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Stack spacing={{ xs: 3, md: 4 }}>
                <Chip
                  icon={<CleanHands />}
                  label="Éducation environnementale"
                  sx={{ alignSelf: 'flex-start' }}
                />
                
                <Typography variant="h3" fontWeight={700} sx={{ mb: 2 }}>
                  Apprenez les bonnes pratiques
                </Typography>
                
                <Typography variant="body1" color="text.secondary" fontSize="1.1rem" sx={{ lineHeight: 1.7, mb: 3 }}>
                  Découvrez comment trier correctement vos déchets, réduire votre impact 
                  environnemental et contribuer à un Labé plus propre et plus durable.
                </Typography>
                
                <Stack spacing={3}>
                  {['Tri sélectif', 'Compostage', 'Réduction des déchets', 'Recyclage créatif'].map((item) => (
                    <Stack direction="row" alignItems="center" spacing={2} key={item}>
                      <CheckCircle color="primary" />
                      <Typography variant="body1" fontWeight={500}>
                        {item}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
                
                <Button
                  component={Link}
                  to="/sensibilisation"
                  variant="contained"
                  size="large"
                  endIcon={<ArrowForward />}
                  sx={{ alignSelf: 'flex-start', mt: 4 }}
                >
                  Découvrir nos conseils
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Before/After Gallery */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Box textAlign="center" mb={6}>
          <Typography variant="h2" gutterBottom fontWeight={700}>
            Nos interventions
          </Typography>
          <Typography variant="h6" color="text.secondary">
            Découvrez les transformations réalisées grâce à vos signalements
          </Typography>
        </Box>
        
        <Grid container spacing={4}>
          {beforeAfterImages.map((item, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Card sx={{ overflow: 'hidden' }}>
                <Box sx={{ position: 'relative' }}>
                  <Grid container>
                    <Grid item xs={6}>
                      <Box
                        component="img"
                        src={item.before}
                        alt="Avant"
                        sx={{ width: '100%', height: 150, objectFit: 'cover' }}
                      />
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 8,
                          left: 8,
                          bgcolor: 'error.main',
                          color: 'white',
                          px: 1,
                          py: 0.5,
                          borderRadius: 1,
                          fontSize: '0.75rem',
                          fontWeight: 600
                        }}
                      >
                        AVANT
                      </Box>
                    </Grid>
                    <Grid item xs={6}>
                      <Box
                        component="img"
                        src={item.after}
                        alt="Après"
                        sx={{ width: '100%', height: 150, objectFit: 'cover' }}
                      />
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 8,
                          right: 8,
                          bgcolor: 'success.main',
                          color: 'white',
                          px: 1,
                          py: 0.5,
                          borderRadius: 1,
                          fontSize: '0.75rem',
                          fontWeight: 600
                        }}
                      >
                        APRÈS
                      </Box>
                    </Grid>
                  </Grid>
                </Box>
                <CardContent>
                  <Typography variant="h6" gutterBottom fontWeight={600}>
                    {item.location}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {item.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Testimonials */}
      <Box sx={{ bgcolor: 'primary.50', py: 8 }}>
        <Container maxWidth="lg">
          <Box textAlign="center" mb={6}>
            <Typography variant="h2" gutterBottom fontWeight={700}>
              Ce que disent nos citoyens
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Témoignages de la communauté SappoDéchet
            </Typography>
          </Box>
          
          <Grid container spacing={4}>
            {testimonials.map((testimonial, index) => (
              <Grid item xs={12} md={4} key={index}>
                <Card sx={{ height: '100%', p: 3 }}>
                  <Stack spacing={2}>
                    <Rating value={testimonial.rating} readOnly size="small" />
                    <Typography variant="body1" fontStyle="italic">
                      "{testimonial.comment}"
                    </Typography>
                    <Stack direction="row" alignItems="center" spacing={2}>
                      <Avatar src={testimonial.avatar} />
                      <Box>
                        <Typography variant="subtitle2" fontWeight={600}>
                          {testimonial.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {testimonial.role}
                        </Typography>
                      </Box>
                    </Stack>
                  </Stack>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* CTA Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #22c55e, #16a34a)',
          color: 'white',
          py: 8,
          textAlign: 'center'
        }}
      >
        <Container maxWidth="md">
          <Stack spacing={3} alignItems="center">
            <Groups sx={{ fontSize: 64 }} />
            <Typography variant="h3" fontWeight={700}>
              Rejoignez le mouvement
            </Typography>
            <Typography variant="h6" sx={{ opacity: 0.9 }}>
              Plus de 1000 citoyens nous font déjà confiance pour maintenir Labé propre
            </Typography>
            <Button
              component={Link}
              to="/register"
              variant="contained"
              size="large"
              sx={{
                bgcolor: 'white',
                color: 'primary.main',
                py: 2,
                px: 4,
                fontSize: '1.1rem',
                '&:hover': {
                  bgcolor: 'grey.100',
                  transform: 'translateY(-2px)'
                }
              }}
            >
              Créer mon compte gratuitement
            </Button>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
}
