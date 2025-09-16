import { Box, Typography, Container, Card, CardContent, Stack, Paper } from '@mui/material';
import { 
  Recycling, Warning, CheckCircle, 
  Info, School, VideoLibrary, Description
} from '@mui/icons-material';

export default function Sensibilisation() {
  const wasteTypes = [
    {
      type: 'Plastique',
      icon: <Recycling color="primary" />,
      description: 'Bouteilles, sacs, emballages',
      tips: [
        'Rincer avant de jeter',
        'Écraser pour économiser l\'espace',
        'Privilégier le recyclage'
      ]
    },
    {
      type: 'Végétaux',
      icon: <Recycling color="success" />,
      description: 'Feuilles, branches, herbe',
      tips: [
        'Composter si possible',
        'Ne pas brûler',
        'Utiliser pour le jardinage'
      ]
    },
    {
      type: 'Dangereux',
      icon: <Warning color="error" />,
      description: 'Piles, médicaments, produits chimiques',
      tips: [
        'Ne jamais jeter à la poubelle',
        'Apporter en déchetterie',
        'Respecter les consignes de sécurité'
      ]
    },
    {
      type: 'Ménager',
      icon: <CheckCircle color="info" />,
      description: 'Déchets de cuisine, emballages',
      tips: [
        'Trier correctement',
        'Réduire les emballages',
        'Composter les déchets organiques'
      ]
    }
  ];

  const educationalResources = [
    {
      title: 'Guide du tri sélectif',
      type: 'PDF',
      icon: <Description color="primary" />,
      description: 'Document complet expliquant comment trier vos déchets'
    },
    {
      title: 'Vidéo : Impact des déchets',
      type: 'Vidéo',
      icon: <VideoLibrary color="success" />,
      description: 'Documentaire sur l\'impact environnemental des déchets'
    },
    {
      title: 'Quiz interactif',
      type: 'Quiz',
      icon: <School color="warning" />,
      description: 'Testez vos connaissances sur la gestion des déchets'
    }
  ];

  const bestPractices = [
    'Réduire la consommation d\'emballages',
    'Privilégier les produits réutilisables',
    'Composter les déchets organiques',
    'Participer aux programmes de recyclage',
    'Éduquer les enfants dès le plus jeune âge',
    'Organiser des actions de nettoyage communautaires'
  ];

  return (
    <Box>
      {/* Header */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #4caf50 0%, #2e7d32 100%)',
          color: 'white',
          py: 6,
          textAlign: 'center'
        }}
      >
        <Container maxWidth="lg">
          <Typography variant="h3" fontWeight={700} gutterBottom>
            Sensibilisation et éducation
          </Typography>
          <Typography variant="h6" sx={{ opacity: 0.9 }}>
            Ensemble, apprenons à mieux gérer nos déchets pour un avenir plus durable
          </Typography>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 6 }}>
        {/* Pourquoi garder la ville propre */}
        <Paper sx={{ p: 4, mb: 6 }}>
          <Typography variant="h4" fontWeight={700} gutterBottom color="primary">
            Pourquoi garder la ville propre ?
          </Typography>
          <Stack direction="row" spacing={3} sx={{ mt: 2, flexWrap: 'wrap' }}>
            <Box sx={{ flex: 5, minWidth: 300 }}>
              <Typography variant="body1" paragraph>
                Une ville propre est essentielle pour la santé et le bien-être de tous ses habitants. 
                Les déchets mal gérés peuvent causer de nombreux problèmes :
              </Typography>
              <Stack spacing={5}>
                <Box display="flex" alignItems="center">
                  <Warning color="error" sx={{ mr: 2 }} />
                  <Typography>Risques sanitaires et propagation de maladies</Typography>
                </Box>
                <Box display="flex" alignItems="center">
                  <Warning color="error" sx={{ mr: 2 }} />
                  <Typography>Pollution de l'air et de l'eau</Typography>
                </Box>
                <Box display="flex" alignItems="center">
                  <Warning color="error" sx={{ mr: 2 }} />
                  <Typography>Dégradation de l'environnement</Typography>
                </Box>
                <Box display="flex" alignItems="center">
                  <Warning color="error" sx={{ mr: 2 }} />
                  <Typography>Impact négatif sur le tourisme et l'économie</Typography>
                </Box>
              </Stack>
            </Box>
            <Box sx={{ flex: 1, minWidth: 300 }}>
              <Typography variant="body1" paragraph>
                À l'inverse, une ville propre apporte de nombreux bénéfices :
              </Typography>
              <Stack spacing={1}>
                <Box display="flex" alignItems="center">
                  <CheckCircle color="success" sx={{ mr: 2 }} />
                  <Typography>Amélioration de la qualité de vie</Typography>
                </Box>
                <Box display="flex" alignItems="center">
                  <CheckCircle color="success" sx={{ mr: 2 }} />
                  <Typography>Protection de la biodiversité</Typography>
                </Box>
                <Box display="flex" alignItems="center">
                  <CheckCircle color="success" sx={{ mr: 2 }} />
                  <Typography>Création d'emplois dans la gestion des déchets</Typography>
                </Box>
                <Box display="flex" alignItems="center">
                  <CheckCircle color="success" sx={{ mr: 2 }} />
                  <Typography>Image positive de la ville</Typography>
                </Box>
              </Stack>
            </Box>
          </Stack>
        </Paper>

        {/* Types de déchets et conseils */}
        <Typography variant="h4" fontWeight={700} gutterBottom mb={4}>
          Types de déchets et conseils pratiques
        </Typography>
        <Stack direction="row" spacing={3} sx={{ mb: 10, flexWrap: 'wrap' }}>
          {wasteTypes.map((waste, index) => (
            <Card key={index} sx={{ flex: 5, minWidth: 300 }}>
              <CardContent>
                <Box display="flex" alignItems="center" mb={2}>
                  {waste.icon}
                  <Typography variant="h6" fontWeight={600} ml={2}>
                    {waste.type}
                  </Typography>
                </Box>
                <Typography color="text.secondary" paragraph>
                  {waste.description}
                </Typography>
                <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                  Conseils :
                </Typography>
                <Stack spacing={1}>
                  {waste.tips.map((tip, tipIndex) => (
                    <Box key={tipIndex} display="flex" alignItems="center">
                      <CheckCircle color="success" sx={{ mr: 5, fontSize: 16 }} />
                      <Typography variant="body2">{tip}</Typography>
                    </Box>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>

        {/* Bonnes pratiques */}
        <Paper sx={{ p: 4, mb: 6, backgroundColor: 'grey.50' }}>
          <Typography variant="h4" fontWeight={700} gutterBottom color="primary">
            Bonnes pratiques au quotidien
          </Typography>
          <Stack direction="row" spacing={3} sx={{ mt: 2, flexWrap: 'wrap' }}>
            <Box sx={{ flex: 1, minWidth: 300 }}>
              <Typography variant="body1" paragraph>
                Adopter de bonnes pratiques de gestion des déchets au quotidien 
                peut avoir un impact significatif sur l'environnement.
              </Typography>
            </Box>
            <Box sx={{ flex: 1, minWidth: 300 }}>
              <Stack direction="row" spacing={2} sx={{ flexWrap: 'wrap' }}>
                {bestPractices.map((practice, index) => (
                  <Box key={index} sx={{ minWidth: 200, mb: 1 }}>
                    <Box display="flex" alignItems="center">
                      <Recycling color="success" sx={{ mr: 1, fontSize: 20 }} />
                      <Typography variant="body2">{practice}</Typography>
                    </Box>
                  </Box>
                ))}
              </Stack>
            </Box>
          </Stack>
        </Paper>

        {/* Ressources éducatives */}
        <Typography variant="h4" fontWeight={700} gutterBottom mb={4}>
          Ressources éducatives
        </Typography>
        <Stack direction="row" spacing={3} sx={{ mb: 6, flexWrap: 'wrap' }}>
          {educationalResources.map((resource, index) => (
            <Card key={index} sx={{ flex: 1, minWidth: 250, textAlign: 'center' }}>
              <CardContent>
                <Box mb={2}>
                  {resource.icon}
                </Box>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  {resource.title}
                </Typography>
                <Typography color="text.secondary" paragraph>
                  {resource.description}
                </Typography>
                <Typography variant="caption" color="primary" fontWeight={600}>
                  {resource.type}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Stack>

        {/* Appel à l'action */}
        <Paper sx={{ p: 4, textAlign: 'center', backgroundColor: 'primary.main', color: 'white' }}>
          <Typography variant="h5" fontWeight={700} gutterBottom>
            Prêt à agir pour un avenir plus propre ?
          </Typography>
          <Typography variant="body1" sx={{ mb: 3, opacity: 0.9 }}>
            Chaque petit geste compte. Commencez par signaler un problème dans votre quartier 
            et encouragez vos voisins à faire de même.
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.8 }}>
            Ensemble, nous pouvons transformer notre ville et créer un exemple 
            pour les générations futures.
          </Typography>
        </Paper>
      </Container>
    </Box>
  );
}
