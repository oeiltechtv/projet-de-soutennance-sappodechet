import React, { useState, useCallback } from 'react';
import { Box, Typography, TextField, Button, Stack, Alert, Paper } from '@mui/material';
import { MyLocation } from '@mui/icons-material';
import LeafletMapWrapper from './LeafletMapWrapper';

interface LocationPickerProps {
  onLocationSelect: (lat: number, lng: number) => void;
  initialPosition?: [number, number];
  height?: number;
  disabled?: boolean;
}

export default function LocationPicker({
  onLocationSelect,
  initialPosition = [9.6412, -13.5784], // Conakry par défaut
  height = 300,
  disabled = false
}: LocationPickerProps) {
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(
    initialPosition ? { lat: initialPosition[0], lng: initialPosition[1] } : null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLocationSelect = useCallback((lat: number, lng: number) => {
    if (disabled) return;
    const newLocation = { lat, lng };
    setLocation(newLocation);
    onLocationSelect(lat, lng);
    setError(null);
  }, [disabled, onLocationSelect]);

  const getCurrentLocation = useCallback(() => {
    if (disabled) return;
    if (!navigator.geolocation) {
      setError('Géolocalisation non supportée par votre navigateur.');
      return;
    }

    setLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        handleLocationSelect(latitude, longitude);
        setLoading(false);
      },
      (err) => {
        setError('Erreur de géolocalisation : ' + err.message);
        setLoading(false);
      },
      { enableHighAccuracy: true }
    );
  }, [disabled, handleLocationSelect]);

  const clearLocation = useCallback(() => {
    if (disabled) return;
    setLocation(null);
    setError(null);
  }, [disabled]);

  const handleManualInput = (field: 'lat' | 'lng', value: string) => {
    if (disabled) return;
    const numValue = parseFloat(value);
    if (isNaN(numValue)) return;
    const newLocation = location ? { ...location } : { lat: 0, lng: 0 };
    newLocation[field] = numValue;
    setLocation(newLocation);
    onLocationSelect(newLocation.lat, newLocation.lng);
  };

  return (
    <Box>
      <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
        Localisation du signalement
      </Typography>

      {error && (
        <Alert severity="info" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Stack spacing={2}>
        <Button
          variant="outlined"
          startIcon={<MyLocation />}
          onClick={getCurrentLocation}
          disabled={disabled || loading}
          size="small"
          fullWidth
        >
          {loading ? 'Localisation...' : 'Obtenir ma position GPS'}
        </Button>

        <Box display="flex" gap={2}>
          <TextField
            label="Latitude"
            value={location?.lat || ''}
            onChange={(e) => handleManualInput('lat', e.target.value)}
            fullWidth
            size="small"
            placeholder="Ex: 9.6412"
            disabled={disabled}
            type="number"
            inputProps={{ step: "any" }}
          />
          <TextField
            label="Longitude"
            value={location?.lng || ''}
            onChange={(e) => handleManualInput('lng', e.target.value)}
            fullWidth
            size="small"
            placeholder="Ex: -13.5784"
            disabled={disabled}
            type="number"
            inputProps={{ step: "any" }}
          />
        </Box>

        <Paper variant="outlined" sx={{ height, overflow: 'hidden' }}>
          <LeafletMapWrapper
            center={location ? [location.lat, location.lng] : initialPosition}
            zoom={13}
            height="100%"
            onMapClick={handleLocationSelect}
            markers={location ? [{
              id: 'selected-location',
              lat: location.lat,
              lng: location.lng,
              isUserLocation: true
            }] : []}
          />
        </Paper>

        {location && (
          <Box sx={{ p: 2, bgcolor: 'success.50', borderRadius: 1 }}>
            <Typography variant="body2" color="success.main" fontWeight="medium">
              Position sélectionnée:
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Latitude: {location.lat.toFixed(6)}, Longitude: {location.lng.toFixed(6)}
            </Typography>
          </Box>
        )}

        <Typography variant="caption" color="text.secondary">
          Cliquez sur la carte, utilisez le bouton GPS ou entrez manuellement les coordonnées
        </Typography>
      </Stack>
    </Box>
  );
}
