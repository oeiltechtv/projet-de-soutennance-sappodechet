import { Box, Typography, Button, Stack, Card, CardContent, Container } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { 
  Recycling, Report, Schedule, TrendingUp, 
  Security, Public, Support, Info
} from '@mui/icons-material';

export default function Accueil() {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Report color="primary" sx={{ fontSize: 48 }} />,
      title: 'Signalement rapide',
      description: 'Signalez les problèmes de déchets dans votre quartier en quelques clics avec photos'
    },
    {
      icon: <Schedule color="success" sx={{ fontSize: 48 }} />,
      title: 'Suivi en temps réel',
      description: 'Suivez l\'état de vos signalements et les plannings de collecte'
    },
    {
      icon: <Security color="warning" sx={{ fontSize: 48 }} />,
      title: 'Sécurisé et fiable',
      description: 'Vos données sont protégées et gérées par des professionnels'
    },
    {
      icon: <TrendingUp color="info" sx={{ fontSize: 48 }} />,
      title: 'Statistiques détaillées',
      description: 'Visualisez l\'impact de vos actions sur la propreté de la ville'
    }
  ];

  const benefits = [
    'Amélioration de la qualité de vie',
    'Réduction des risques sanitaires',
    'Protection de l\'environnement',
    'Création d\'emplois locaux',
    'Renforcement de la communauté'
  ];

  return (
    <Box>
      {/* Hero Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg,rgb(12, 52, 232) 0%,rgb(85, 14, 156) 100%)',
          color: 'white',
          py: 8,
          textAlign: 'center'
        }}
      >
        <Container maxWidth="lg">
          <Typography variant="h2" fontWeight={700} gutterBottom>
            SappoDéchet
          </Typography>
          <Typography variant="h5" sx={{ mb: 4, opacity: 0.9 }}>
            Ensemble pour une ville plus propre et durable
          </Typography>
          <Typography variant="body1" sx={{ mb: 4, opacity: 0.8, maxWidth: 600, mx: 'auto' }}>
            Rejoignez la communauté des citoyens engagés dans la propreté de notre ville. 
            Signalez, suivez et contribuez à l'amélioration de notre environnement.
          </Typography>
          <Stack direction="row" spacing={2} justifyContent="center" flexWrap="wrap">
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate('/inscription')}
              sx={{
                py: 1.5,
                px: 4,
                fontSize: '1.1rem',
                fontWeight: 600,
                backgroundColor: 'white',
                color: 'primary.main',
                '&:hover': {
                  backgroundColor: 'grey.100'
                }
              }}
            >
              Rejoindre la communauté
            </Button>
            <Button
              variant="outlined"
              size="large"
              onClick={() => navigate('/connexion')}
              sx={{
                py: 1.5,
                px: 4,
                fontSize: '1.1rem',
                fontWeight: 600,
                borderColor: 'white',
                color: 'white',
                '&:hover': {
                  borderColor: 'white',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)'
                }
              }}
            >
              Se connecter
            </Button>
          </Stack>
        </Container>
      </Box>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography variant="h4" fontWeight={700} textAlign="center" mb={6}>
          Pourquoi choisir SappoDéchet ?
        </Typography>
        
        <Stack direction="row" spacing={4} sx={{ flexWrap: 'wrap' }}>
          {features.map((feature, index) => (
            <Card key={index} sx={{ flex: 1, minWidth: 300, textAlign: 'center' }}>
              <CardContent sx={{ p: 4 }}>
                <Box mb={2}>
                  {feature.icon}
                </Box>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  {feature.title}
                </Typography>
                <Typography color="text.secondary">
                  {feature.description}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Stack>
      </Container>

      {/* Benefits Section */}
      <Box sx={{ backgroundColor: 'grey.50', py: 8 }}>
        <Container maxWidth="lg">
          <Stack direction="row" spacing={6} alignItems="center" sx={{ flexWrap: 'wrap' }}>
            <Box sx={{ flex: 1, minWidth: 300 }}>
              <Typography variant="h4" fontWeight={700} gutterBottom>
                Les avantages d'une ville propre
              </Typography>
              <Typography variant="body1" color="text.secondary" paragraph>
                Une ville propre n'est pas seulement esthétique, elle apporte de nombreux 
                bénéfices à tous ses habitants et à l'environnement.
              </Typography>
              <Stack spacing={1}>
                {benefits.map((benefit, index) => (
                  <Box key={index} display="flex" alignItems="center">
                    <Recycling color="success" sx={{ mr: 2, fontSize: 20 }} />
                    <Typography>{benefit}</Typography>
                  </Box>
                ))}
              </Stack>
            </Box>
            <Box sx={{ flex: 1, minWidth: 300 }}>
              <Box
                sx={{
                  height: 300,
                  backgroundColor: 'primary.main',
                  borderRadius: 3,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '1.2rem',
                  fontWeight: 600
                }}
              >
                Image illustrative
              </Box>
            </Box>
          </Stack>
        </Container>
      </Box>

      {/* CTA Section */}
      <Container maxWidth="lg" sx={{ py: 8, textAlign: 'center' }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          Prêt à agir ?
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: 600, mx: 'auto' }}>
          Rejoignez des milliers de citoyens qui ont déjà fait le choix de contribuer 
          à la propreté de notre ville. Chaque signalement compte !
        </Typography>
        <Stack direction="row" spacing={2} justifyContent="center" flexWrap="wrap">
          <Button
            variant="contained"
            size="large"
            onClick={() => navigate('/inscription')}
            startIcon={<Support />}
            sx={{ py: 1.5, px: 4, fontSize: '1.1rem', fontWeight: 600 }}
          >
            Commencer maintenant
          </Button>
          <Button
            variant="outlined"
            size="large"
            onClick={() => navigate('/plannings')}
            startIcon={<Info />}
            sx={{ py: 1.5, px: 4, fontSize: '1.1rem', fontWeight: 600 }}
          >
            Voir les plannings
          </Button>
        </Stack>
      </Container>
    </Box>
  );
}
