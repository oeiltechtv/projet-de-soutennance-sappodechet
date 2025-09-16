import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Stack,
  Alert,
  MenuItem
} from '@mui/material';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/client';

const quartiersConakry = [
  'Bambeto',
  'Kaloum', 
  'Matam',
  'Dixinn',
  'Ratoma',
  'Matoto',
  'Hafia',
  'Almamya',
  'Boulbinet',
  'Tombo',
  'Coronthie',
  'Sandervalia',
  'Kipé',
  'Sonfonia',
  'Kagbelen',
  'Koloma',
  'Lambandji',
  'Cosa'
];

export default function Profil() {
  const { user, refreshUserData } = useAuth();
  const [formData, setFormData] = useState({
    nomComplet: user?.nomComplet || '',
    telephone: user?.telephone || '',
    adresse: user?.adresse || '',
    quartier: user?.quartier || ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{text: string, severity: 'success' | 'error'} | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      await api.put('/api/auth/moi', formData);
      await refreshUserData();
      setMessage({
        text: 'Profil mis à jour avec succès !',
        severity: 'success'
      });
    } catch (error: any) {
      console.error('Erreur mise à jour profil:', error);
      setMessage({
        text: error.response?.data?.message || 'Erreur lors de la mise à jour',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box p={3}>
      <Typography variant="h5" fontWeight={700} mb={3}>
        Mon Profil
      </Typography>

      <Paper elevation={3} sx={{ p: 3, maxWidth: 600 }}>
        {message && (
          <Alert severity={message.severity} sx={{ mb: 3 }}>
            {message.text}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <Stack spacing={3}>
            <TextField
              label="Nom complet"
              name="nomComplet"
              value={formData.nomComplet}
              onChange={handleChange}
              required
              disabled={loading}
            />

            <TextField
              label="Téléphone"
              name="telephone"
              value={formData.telephone}
              onChange={handleChange}
              placeholder="+224XXXXXXXXX"
              disabled={loading}
            />

            <TextField
              select
              label="Quartier"
              name="quartier"
              value={formData.quartier}
              onChange={handleChange}
              helperText="Sélectionnez votre quartier pour participer au classement"
              disabled={loading}
            >
              <MenuItem value="">-- Sélectionner un quartier --</MenuItem>
              {quartiersConakry.map((quartier) => (
                <MenuItem key={quartier} value={quartier}>
                  {quartier}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Adresse"
              name="adresse"
              value={formData.adresse}
              onChange={handleChange}
              multiline
              rows={2}
              disabled={loading}
            />

            <Button
              type="submit"
              variant="contained"
              disabled={loading}
              sx={{ alignSelf: 'flex-start' }}
            >
              {loading ? 'Mise à jour...' : 'Mettre à jour'}
            </Button>
          </Stack>
        </form>
      </Paper>
    </Box>
  );
}