import React from 'react';
import {
  Box,
  Container,
  Grid,
  Typography,
  Link,
  Stack,
  IconButton,
  Divider
} from '@mui/material';
import {
  Facebook,
  Twitter,
  Instagram,
  LinkedIn,
  Email,
  Phone,
  LocationOn,
  Delete as DeleteIcon
} from '@mui/icons-material';
import { Link as RouterLink } from 'react-router-dom';

const footerLinks = {
  navigation: [
    { label: 'Accueil', path: '/' },
    { label: 'Signalement', path: '/signaler' },
    { label: 'Planning collecte', path: '/planning' },
    { label: 'Sensibilisation', path: '/sensibilisation' }
  ],
  legal: [
    { label: 'Politique de confidentialité', path: '/privacy' },
    { label: 'Conditions d\'utilisation', path: '/terms' },
    { label: 'Contact', path: '/contact' },
    { label: 'À propos', path: '/about' }
  ]
};

const socialLinks = [
  { icon: <Facebook />, url: '#', label: 'Facebook' },
  { icon: <Twitter />, url: '#', label: 'Twitter' },
  { icon: <Instagram />, url: '#', label: 'Instagram' },
  { icon: <LinkedIn />, url: '#', label: 'LinkedIn' }
];

export default function Footer() {
  return (
    <Box component="footer">
      {/* Couche principale - Contenu du footer */}
      <Box
        sx={{
          bgcolor: 'grey.900',
          color: 'white',
          pt: { xs: 6, md: 8 },
          pb: { xs: 4, md: 6 }
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={{ xs: 4, md: 6 }}>
            {/* Logo et description */}
            <Grid item xs={12} md={4}>
              <Stack spacing={3}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box
                    sx={{
                      bgcolor: 'primary.main',
                      borderRadius: '50%',
                      p: 1.5,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <DeleteIcon sx={{ color: 'white', fontSize: '1.8rem' }} />
                  </Box>
                  <Typography
                    variant="h4"
                    sx={{
                      fontWeight: 700,
                      background: 'linear-gradient(45deg, #22c55e, #4ade80)',
                      backgroundClip: 'text',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent'
                    }}
                  >
                    SappoDéchet
                  </Typography>
                </Box>
                
                <Typography variant="body1" sx={{ color: 'grey.300', lineHeight: 1.7, maxWidth: '300px' }}>
                  Plateforme citoyenne pour maintenir la propreté de Labé. 
                  Ensemble, construisons une ville plus propre et plus durable pour les générations futures.
                </Typography>
                
                <Box>
                  <Typography variant="subtitle2" sx={{ color: 'grey.400', mb: 2, fontWeight: 600 }}>
                    Suivez-nous
                  </Typography>
                  <Stack direction="row" spacing={1}>
                    {socialLinks.map((social, index) => (
                      <IconButton
                        key={index}
                        component="a"
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{
                          color: 'grey.400',
                          bgcolor: 'grey.800',
                          width: 44,
                          height: 44,
                          '&:hover': {
                            color: 'white',
                            bgcolor: 'primary.main',
                            transform: 'translateY(-2px)'
                          },
                          transition: 'all 0.3s ease'
                        }}
                        aria-label={social.label}
                      >
                        {social.icon}
                      </IconButton>
                    ))}
                  </Stack>
                </Box>
              </Stack>
            </Grid>

            {/* Liens de navigation */}
            <Grid item xs={12} sm={6} md={2}>
              <Stack spacing={2}>
                <Typography variant="h6" sx={{ color: 'white', fontWeight: 700, fontSize: '1.1rem' }}>
                  Navigation
                </Typography>
                <Stack spacing={1.5}>
                  {footerLinks.navigation.map((link, index) => (
                    <Link
                      key={index}
                      component={RouterLink}
                      to={link.path}
                      sx={{
                        color: 'grey.300',
                        textDecoration: 'none',
                        fontSize: '0.95rem',
                        fontWeight: 400,
                        '&:hover': {
                          color: 'primary.main',
                          paddingLeft: '8px'
                        },
                        transition: 'all 0.3s ease'
                      }}
                    >
                      {link.label}
                    </Link>
                  ))}
                </Stack>
              </Stack>
            </Grid>

            {/* Liens légaux */}
            <Grid item xs={12} sm={6} md={3}>
              <Stack spacing={2}>
                <Typography variant="h6" sx={{ color: 'white', fontWeight: 700, fontSize: '1.1rem' }}>
                  Informations légales
                </Typography>
                <Stack spacing={1.5}>
                  {footerLinks.legal.map((link, index) => (
                    <Link
                      key={index}
                      component={RouterLink}
                      to={link.path}
                      sx={{
                        color: 'grey.300',
                        textDecoration: 'none',
                        fontSize: '0.95rem',
                        fontWeight: 400,
                        '&:hover': {
                          color: 'primary.main',
                          paddingLeft: '8px'
                        },
                        transition: 'all 0.3s ease'
                      }}
                    >
                      {link.label}
                    </Link>
                  ))}
                </Stack>
              </Stack>
            </Grid>

            {/* Contact */}
            <Grid item xs={12} md={3}>
              <Stack spacing={2}>
                <Typography variant="h6" sx={{ color: 'white', fontWeight: 700, fontSize: '1.1rem' }}>
                  Nous contacter
                </Typography>
                <Stack spacing={2.5}>
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                    <LocationOn sx={{ color: 'primary.main', fontSize: '1.3rem', mt: 0.2 }} />
                    <Box>
                      <Typography variant="body2" sx={{ color: 'white', fontWeight: 500, mb: 0.5 }}>
                        Adresse
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'grey.300', lineHeight: 1.5 }}>
                        Labé, République de Guinée
                      </Typography>
                    </Box>
                  </Box>
                  
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                    <Phone sx={{ color: 'primary.main', fontSize: '1.3rem', mt: 0.2 }} />
                    <Box>
                      <Typography variant="body2" sx={{ color: 'white', fontWeight: 500, mb: 0.5 }}>
                        Téléphone
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'grey.300' }}>
                        +224 XX XX XX XX
                      </Typography>
                    </Box>
                  </Box>
                  
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                    <Email sx={{ color: 'primary.main', fontSize: '1.3rem', mt: 0.2 }} />
                    <Box>
                      <Typography variant="body2" sx={{ color: 'white', fontWeight: 500, mb: 0.5 }}>
                        Email
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'grey.300' }}>
                        contact@sappodechet.gn
                      </Typography>
                    </Box>
                  </Box>
                </Stack>
              </Stack>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Couche inférieure - Copyright et mentions légales */}
      <Box
        sx={{
          bgcolor: 'grey.950',
          color: 'grey.400',
          py: 3,
          borderTop: '1px solid',
          borderColor: 'grey.800'
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 2,
              textAlign: { xs: 'center', md: 'left' }
            }}
          >
            <Typography variant="body2" sx={{ color: 'grey.400', fontSize: '0.9rem' }}>
              © 2025 SappoDéchet. Tous droits réservés.
            </Typography>
            
            <Stack 
              direction={{ xs: 'column', sm: 'row' }} 
              spacing={{ xs: 1, sm: 3 }}
              alignItems="center"
            >
              <Typography variant="body2" sx={{ color: 'grey.500', fontSize: '0.85rem' }}>
                Développé avec ❤️ pour la ville de Labé
              </Typography>
              <Typography variant="body2" sx={{ color: 'grey.500', fontSize: '0.85rem' }}>
                Version 1.0.0
              </Typography>
            </Stack>
          </Box>
        </Container>
      </Box>
    </Box>
  );
}
