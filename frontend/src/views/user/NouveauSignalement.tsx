import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Box, 
  Typography, 
  TextField, 
  Button, 
  Stack, 
  Paper, 
  MenuItem, 
  Alert, 
  CircularProgress,
  ButtonGroup,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid 
} from '@mui/material';
import { PhotoCamera, CameraAlt, Upload } from '@mui/icons-material';
import api from '../../api/client';
import LocationPicker from '../../components/LocationPicker';
import CameraCapture from '../../components/CameraCapture';

type ErrorType = {
  lieu?: string;
  quartier?: string;
  typeDechet?: string;
  photo?: string;
  latitude?: string;
  longitude?: string;
  submit?: string;
};

export default function NouveauSignalement() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    lieu: '',
    quartier: '',
    typeDechet: 'plastique',
    description: '',
    latitude: '',
    longitude: '',
  });
  const [photo, setPhoto] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<ErrorType>({});
  const [message, setMessage] = useState<{text: string, severity: 'success' | 'error'} | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name as keyof ErrorType]) {
      setErrors(prev => ({
        ...prev,
        [name]: undefined
      }));
    }
  };

  const handleLocationSelect = useCallback((lat: number, lng: number) => {
    setFormData(prev => ({
      ...prev,
      latitude: lat.toString(),
      longitude: lng.toString()
    }));
    
    // Effacer les erreurs de localisation
    if (errors.latitude) {
      setErrors(prev => ({
        ...prev,
        latitude: undefined
      }));
    }
  }, [errors.latitude]);





  const validate = (): boolean => {
    const newErrors: ErrorType = {};
    if (!formData.lieu.trim()) newErrors.lieu = 'Le lieu est requis';
    if (!formData.quartier.trim()) newErrors.quartier = 'Le quartier est requis';
    if (!formData.typeDechet) newErrors.typeDechet = 'Veuillez sélectionner un type de déchet';
    if (!photo) newErrors.photo = 'Une photo est requise';
    if (!formData.latitude || !formData.longitude) {
      newErrors.latitude = 'Veuillez sélectionner la position sur la carte';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) {
      setMessage({
        text: 'Veuillez corriger les erreurs dans le formulaire',
        severity: 'error'
      });
      return;
    }

    setLoading(true);
    setMessage(null);
    
    try {
      const form = new FormData();
      form.append('lieu', formData.lieu);
      form.append('quartier', formData.quartier);
      form.append('typeDechet', formData.typeDechet);
      if (formData.description) form.append('description', formData.description);
      if (photo) form.append('photo', photo);
      if (formData.latitude) form.append('latitude', formData.latitude);
      if (formData.longitude) form.append('longitude', formData.longitude);

      console.log('Envoi du signalement avec photo:', photo?.name);
      
      const response = await api.post('/api/signalements', form, { 
        headers: { 
          'Content-Type': 'multipart/form-data' 
        } 
      });
      
      console.log('Réponse du serveur:', response.data);
      
      // Ouvrir une boîte de dialogue de succès et ne pas afficher l'alerte inline
      setMessage(null);
      setSuccessOpen(true);
      
    } catch (err: any) {
      console.error('Erreur lors de la création du signalement:', err);
      let errorMessage = 'Une erreur est survenue lors de la création du signalement';
      
      if (err.response) {
        console.error('Détails de l\'erreur:', err.response.data);
        if (err.response.status === 401) {
          errorMessage = 'Votre session a expiré. Veuillez vous reconnecter.';
        } else if (err.response.data?.message) {
          errorMessage = err.response.data.message;
        } else if (err.response.status === 500) {
          errorMessage = 'Erreur serveur. Vérifiez que tous les champs sont corrects.';
        }
      }
      
      setMessage({
        text: errorMessage,
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box p={2}>
      <Typography variant="h5" fontWeight={700} mb={3}>
        Nouveau signalement
      </Typography>
      
      <Paper elevation={3} sx={{ p: 3, maxWidth: 800, mx: 'auto' }}>
        {message && message.severity === 'error' && (
          <Alert 
            severity="error" 
            sx={{ mb: 3 }}
            onClose={() => setMessage(null)}
          >
            {message.text}
          </Alert>
        )}
        
        <Dialog open={successOpen} onClose={() => setSuccessOpen(false)} maxWidth="sm" fullWidth keepMounted disablePortal>
          <DialogTitle sx={{ textAlign: 'center', color: 'success.main', fontWeight: 'bold' }}>
            🎉 Signalement créé avec succès !
          </DialogTitle>
          <DialogContent sx={{ textAlign: 'center', py: 3 }}>
            <Typography variant="h6" sx={{ mb: 2, color: 'success.main' }}>
              Merci pour votre engagement citoyen ! 🌱
            </Typography>
            <Typography sx={{ mb: 2 }}>
              Votre signalement a été transmis à nos équipes de nettoyage. 
              <strong>Nous interviendrons dans les plus brefs délais</strong> pour nettoyer cette zone.
            </Typography>
            <Typography sx={{ mb: 2, fontStyle: 'italic', color: 'text.secondary' }}>
              "Ensemble, nous construisons un environnement plus propre pour tous ! 🌍"
            </Typography>
            <Typography variant="body2">
              Vous pouvez suivre l'évolution de votre signalement dans votre espace personnel.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ justifyContent: 'center', pb: 3 }}>
            <Button 
              variant="contained" 
              size="large"
              sx={{ px: 4 }}
              onClick={() => {
                setSuccessOpen(false);
                setFormData({
                  lieu: '',
                  quartier: '',
                  typeDechet: 'plastique',
                  description: '',
                  latitude: '',
                  longitude: '',
                });
                setPhoto(null);
                navigate('/espace-citoyen/mes-signalements');
              }}
            >
              OK, Compris !
            </Button>
          </DialogActions>
        </Dialog>
        
        <form onSubmit={handleSubmit}>
          <Stack spacing={3}>
            <TextField
              label="La ville exact *"
              name="lieu"
              value={formData.lieu}
              onChange={handleChange}
              error={!!errors.lieu}
              helperText={errors.lieu || 'Ex: Conakry'}
              fullWidth
              disabled={loading}
            />
            
            <TextField
              label="Quartier *"
              name="quartier"
              value={formData.quartier}
              onChange={handleChange}
              error={!!errors.quartier}
              helperText={errors.quartier || 'Ex: Bambeto'}
              fullWidth
              disabled={loading}
            />
            
            <TextField
              select
              label="Type de déchet *"
              name="typeDechet"
              value={formData.typeDechet}
              onChange={handleChange}
              error={!!errors.typeDechet}
              helperText={errors.typeDechet}
              fullWidth
              disabled={loading}
            >
              <MenuItem value="plastique">Plastique</MenuItem>
              <MenuItem value="verre">Verre</MenuItem>
              <MenuItem value="papier">Papier/Carton</MenuItem>
              <MenuItem value="metal">Métal</MenuItem>
              <MenuItem value="vegetaux">Végétaux</MenuItem>
              <MenuItem value="dangereux">Déchets dangereux</MenuItem>
              <MenuItem value="encombrant">Encombrants</MenuItem>
              <MenuItem value="Dechet au bord de la route">Dechet au bord de la route</MenuItem>
              <MenuItem value="autre">Autre</MenuItem>
            </TextField>
            
            <TextField
              label="Description (optionnel)"
              name="description"
              value={formData.description}
              onChange={handleChange}
              multiline
              rows={3}
              helperText="Décrivez brièvement le problème (type de déchets, quantité, etc.)"
              fullWidth
              disabled={loading}
            />
            
            {/* Sélecteur de localisation */}
            <LocationPicker
              onLocationSelect={handleLocationSelect}
              initialPosition={formData.latitude && formData.longitude ? [parseFloat(formData.latitude), parseFloat(formData.longitude)] : undefined}
              height={350}
              disabled={loading}
            />
            
            {errors.latitude && (
              <Alert severity="error" sx={{ mt: 1 }}>
                {errors.latitude}
              </Alert>
            )}
            
            
            <Box>
              <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
                Photo du signalement *
              </Typography>
              
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 2 }}>
                <Button
                  variant="outlined"
                  startIcon={<CameraAlt />}
                  onClick={() => setShowCamera(true)}
                  disabled={loading}
                  sx={{ flex: 1, minWidth: '200px' }}
                >
                  Prendre une photo
                </Button>
                
                <input
                  accept="image/*"
                  style={{ display: 'none' }}
                  id="file-input"
                  type="file"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      if (e.target.files[0].size > 5 * 1024 * 1024) {
                        setErrors(prev => ({ ...prev, photo: 'La taille de l\'image ne doit pas dépasser 5MB' }));
                        return;
                      }
                      setPhoto(e.target.files[0]);
                      if (errors.photo) {
                        setErrors(prev => ({ ...prev, photo: undefined }));
                      }
                    }
                  }}
                  disabled={loading}
                />
                <label htmlFor="file-input" style={{ flex: 1 }}>
                  <Button
                    variant="outlined"
                    component="span"
                    startIcon={<Upload />}
                    disabled={loading}
                    fullWidth
                    sx={{ minWidth: '200px' }}
                  >
                    Télécharger une image
                  </Button>
                </label>
              </Stack>
              
              <CameraCapture
                open={showCamera}
                onClose={() => setShowCamera(false)}
                onCapture={(file) => {
                  setPhoto(file);
                  if (errors.photo) {
                    setErrors(prev => ({ ...prev, photo: undefined }));
                  }
                }}
              />
              
              {photo && (
                <Typography variant="caption" display="block" sx={{ mt: 1, color: 'text.secondary' }}>
                  {photo.name} ({(photo.size / 1024).toFixed(1)} KB)
                </Typography>
              )}
              
              {errors.photo && (
                <Typography color="error" variant="caption" display="block" sx={{ mt: 1 }}>
                  {errors.photo}
                </Typography>
              )}
              
              <Typography variant="caption" display="block" sx={{ mt: 1, color: 'text.secondary' }}>
                * Photo requise (max 5MB)
              </Typography>
            </Box>
            
            <Box display="flex" justifyContent="flex-end" gap={2} mt={2}>
              <Button 
                variant="outlined" 
                onClick={() => navigate(-1)}
                disabled={loading}
              >
                Annuler
              </Button>
              <Button 
                type="submit" 
                variant="contained" 
                color="primary"
                disabled={loading}
                startIcon={loading ? <CircularProgress size={20} /> : null}
              >
                {loading ? 'Envoi en cours...' : 'Envoyer le signalement'}
              </Button>
            </Box>
          </Stack>
        </form>
      </Paper>
    </Box>
  );
}