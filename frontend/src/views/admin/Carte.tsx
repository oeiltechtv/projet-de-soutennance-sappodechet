import { useEffect, useMemo, useState, useRef, useCallback } from 'react';
import { Box, Stack, Typography, Paper, TextField, Button, CircularProgress, Alert, Divider, List, ListItem, ListItemText, Chip, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import LeafletMapWrapper from '../../components/LeafletMapWrapper';
import api from '../../api/client';
import { useLocation } from 'react-router-dom';

type Report = {
  _id: string;
  lieu: string;
  quartier?: string;
  typeDechet?: string;
  description?: string;
  statut?: 'en_attente' | 'en_cours' | 'resolu';
  photoAvantUrl?: string;
  photoApresUrl?: string;
  latitude?: number;
  longitude?: number;
};

type LocatedReport = Report & { lat?: number; lng?: number };

export default function Carte() {
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reports, setReports] = useState<LocatedReport[]>([]);
  const [focus, setFocus] = useState<[number, number] | undefined>(undefined);
  const [tempMarkers, setTempMarkers] = useState<Record<string, [number, number]>>({});
  const [search, setSearch] = useState('');
  const [geoLoading, setGeoLoading] = useState<string | null>(null);
  const [selectedCoords, setSelectedCoords] = useState<[number, number] | null>(null);
  const [formData, setFormData] = useState({
    typeDechet: '',
    description: ''
  });
  const isMountedRef = useRef(true);
  const [mapKey, setMapKey] = useState(0); // Clé pour forcer le remontage de la carte

  // Réinitialiser la carte quand on change de route
  useEffect(() => {
    // Incrémenter la clé pour forcer le remontage du composant de carte
    setMapKey(prev => prev + 1);
    
    return () => {
      isMountedRef.current = false;
    };
  }, [location.pathname]);

  // Charger les signalements
  useEffect(() => {
    isMountedRef.current = true;
    
    const loadReports = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const res = await api.get('/api/signalements');
        
        if (!isMountedRef.current) return;
        
        let data = res.data;
        if (data && data.data) data = data.data;
        if (!Array.isArray(data)) data = [];
        
        const mapped: LocatedReport[] = data.map((r: Report) => ({
          ...r,
          lat: r.latitude,
          lng: r.longitude,
        }));
        
        if (isMountedRef.current) {
          setReports(mapped);
          setLoading(false);
        }
      } catch (error: any) {
        console.error('❌ Erreur chargement signalements:', error);
        
        if (!isMountedRef.current) return;
        
        // Si l'API échoue, afficher une liste vide plutôt que des données de test
        console.log('⚠️ API indisponible - Aucun signalement à afficher');
        setReports([]);
        setError('Impossible de charger les signalements. Vérifiez la connexion au serveur.');
        setLoading(false);
      }
    };
    
    loadReports();
    
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const markers = useMemo(() => reports.filter(r => typeof r.lat === 'number' && typeof r.lng === 'number') as Array<Required<Pick<LocatedReport, 'lat' | 'lng'>> & Report>, [reports]);

  const handleGeocode = async (r: LocatedReport) => {
    // Désactiver le géocodage en ligne et utiliser les coordonnées par défaut
    // car les services OpenStreetMap ne sont pas accessibles
    setGeoLoading(r._id);
    
    try {
      // Utiliser des coordonnées par défaut pour Conakry avec un léger décalage aléatoire
      // pour éviter que tous les marqueurs soient au même endroit
      const baseCoords: [number, number] = [9.6412, -13.5784];
      const lat = baseCoords[0] + (Math.random() * 0.02 - 0.01); // ±0.01 degré
      const lng = baseCoords[1] + (Math.random() * 0.02 - 0.01); // ±0.01 degré
      const coords: [number, number] = [lat, lng];
      
      setTempMarkers(prev => ({ ...prev, [r._id]: coords }));
      setTimeout(() => {
        if (isMountedRef.current) {
          setFocus(coords);
        }
      }, 200);
      
      console.log(`Utilisation des coordonnées par défaut pour "${r.lieu}" à [${coords[0]}, ${coords[1]}]`);
    } catch (e: any) {
      if (!isMountedRef.current) return;
      console.error('Erreur de géocodage:', e);
      setError(`Impossible de géolocaliser. Utilisez la carte pour placer manuellement.`);
    } finally {
      if (!isMountedRef.current) return;
      setGeoLoading(null);
    }
  };

  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase();
    if (!s) return reports;
    return reports.filter(r =>
      [r.lieu, r.quartier, r.typeDechet, r.description]
        .filter(Boolean)
        .some(v => String(v).toLowerCase().includes(s))
    );
  }, [search, reports]);

  const handleMapClick = useCallback((lat: number, lng: number) => {
    setSelectedCoords([lat, lng]);
    setFocus([lat, lng]);
  }, []);

  const handleFormSubmit = useCallback(async () => {
    if (!selectedCoords || !formData.typeDechet || !formData.description) {
      setError('Veuillez remplir tous les champs et sélectionner une position sur la carte');
      return;
    }

    const abortController = new AbortController();
    const timeoutId = setTimeout(() => abortController.abort(), 15000);

    try {
      await api.post('/api/signalements', {
        latitude: selectedCoords[0],
        longitude: selectedCoords[1],
        typeDechet: formData.typeDechet,
        description: formData.description,
        lieu: 'Position sélectionnée sur carte'
      }, {
        signal: abortController.signal
      });
      
      if (!isMountedRef.current || abortController.signal.aborted) return;
      
      // Réinitialiser le formulaire
      setSelectedCoords(null);
      setFormData({ typeDechet: '', description: '' });
      setError(null);
      
      // Recharger les signalements
      const res = await api.get('/api/signalements', {
        signal: abortController.signal
      });
      
      if (abortController.signal.aborted || !isMountedRef.current) return;
      
      let data = res.data;
      if (data && data.data) data = data.data;
      if (!Array.isArray(data)) data = [];
      
      const mapped: LocatedReport[] = data.map((r: Report) => ({
        ...r,
        lat: r.latitude,
        lng: r.longitude,
      }));
      
      if (isMountedRef.current && !abortController.signal.aborted) {
        setReports(mapped);
      }
    } catch (e: any) {
      if (e.name === 'AbortError') {
        console.log('Envoi du signalement annulé');
        return;
      }
      
      if (!isMountedRef.current) return;
      setError('Erreur lors de l\'envoi du signalement');
    } finally {
      clearTimeout(timeoutId);
    }
  }, [selectedCoords, formData]);

  return (
    <Box>
      <Typography variant="h5" fontWeight={700} mb={2}>Carte des signalements</Typography>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>{error}</Alert>
      )}
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
        <Box flex={1} minHeight={420}>
          <Paper variant="outlined" sx={{ height: 520, overflow: 'hidden' }}>
            {!loading ? (
              <div key={`map-container-${mapKey}`} style={{ height: '100%', width: '100%' }}>
                <LeafletMapWrapper
                  center={focus || [9.64, -13.58]}
                  zoom={7}
                  height="100%"
                  onMapClick={handleMapClick}
                  markers={[
                    ...markers.filter(m => m.lat && m.lng).map(m => ({
                      id: m._id,
                      lat: m.lat!,
                      lng: m.lng!
                    })),
                    ...Object.entries(tempMarkers).map(([id, coords]) => ({
                      id: `temp-${id}`,
                      lat: coords[0],
                      lng: coords[1]
                    })),
                    ...(selectedCoords ? [{
                      id: 'selected',
                      lat: selectedCoords[0],
                      lng: selectedCoords[1]
                    }] : [])
                  ]}
                />
              </div>
            ) : (
              <Box display="flex" justifyContent="center" alignItems="center" height="100%">
                <CircularProgress />
              </Box>
            )}
          </Paper>
          
          {/* Affichage des coordonnées sélectionnées */}
          {selectedCoords && (
            <Paper variant="outlined" sx={{ mt: 2, p: 2, bgcolor: 'success.50' }}>
              <Typography variant="h6" gutterBottom>
                Position sélectionnée
              </Typography>
              <Typography variant="body2">
                Latitude: {selectedCoords[0].toFixed(6)}
              </Typography>
              <Typography variant="body2">
                Longitude: {selectedCoords[1].toFixed(6)}
              </Typography>
            </Paper>
          )}
          
          {/* Formulaire de signalement */}
          <Paper variant="outlined" sx={{ mt: 2, p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Nouveau signalement
            </Typography>
            <Stack spacing={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Type de déchet</InputLabel>
                <Select
                  value={formData.typeDechet}
                  label="Type de déchet"
                  onChange={(e) => setFormData(prev => ({ ...prev, typeDechet: e.target.value }))}
                >
                  <MenuItem value="plastique">Plastique</MenuItem>
                  <MenuItem value="papier">Papier</MenuItem>
                  <MenuItem value="verre">Verre</MenuItem>
                  <MenuItem value="metal">Métal</MenuItem>
                  <MenuItem value="organique">Organique</MenuItem>
                  <MenuItem value="electronique">Électronique</MenuItem>
                  <MenuItem value="autre">Autre</MenuItem>
                </Select>
              </FormControl>
              
              <TextField
                label="Description"
                multiline
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Décrivez le problème de déchets..."
                size="small"
                fullWidth
              />
              
              <Button
                variant="contained"
                onClick={handleFormSubmit}
                disabled={!selectedCoords || !formData.typeDechet || !formData.description}
                fullWidth
              >
                Envoyer le signalement
              </Button>
            </Stack>
          </Paper>
        </Box>
        <Box width={{ xs: '100%', md: 380 }}>
          <Paper variant="outlined" sx={{ p: 2 }}>
            <TextField
              label="Rechercher (lieu, quartier, type...)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              fullWidth
              size="small"
              helperText="Cliquez sur 'Positionner' pour placer un signalement ou cliquez sur la carte"
            />
            <Divider sx={{ my: 2 }} />
            {loading ? (
              <Box display="flex" justifyContent="center" py={4}><CircularProgress /></Box>
            ) : (
              <List sx={{ maxHeight: 430, overflowY: 'auto' }}>
                {filtered.map((r) => (
                  <ListItem key={r._id} alignItems="flex-start" divider secondaryAction={
                    <Stack direction="row" spacing={1}>
                      {(typeof r.lat === 'number' && typeof r.lng === 'number') ? (
                        <Button size="small" onClick={() => setFocus([r.lat!, r.lng!])}>Voir</Button>
                      ) : tempMarkers[r._id] ? (
                        <Button size="small" onClick={() => setFocus(tempMarkers[r._id])}>Voir</Button>
                      ) : (
                        <Button size="small" onClick={() => handleGeocode(r)} disabled={geoLoading === r._id}>
                          {geoLoading === r._id ? <CircularProgress size={16} /> : 'Positionner'}
                        </Button>
                      )}
                    </Stack>
                  }>
                    <ListItemText
                      primary={
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {r.lieu}{r.quartier ? `, ${r.quartier}` : ''}
                          </Typography>
                          {(typeof r.lat === 'number' && typeof r.lng === 'number') && (
                            <Chip label="Localisé" size="small" color="success" sx={{ mt: 0.5 }} />
                          )}
                          {tempMarkers[r._id] && (
                            <Chip label="Position estimée" size="small" color="warning" sx={{ mt: 0.5 }} />
                          )}
                        </Box>
                      }
                      secondary={
                        <>
                          {r.typeDechet && <Typography variant="caption">Type: {r.typeDechet} • </Typography>}
                          {r.statut && <Typography variant="caption">Statut: {r.statut}</Typography>}
                        </>
                      }
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </Paper>
        </Box>
      </Stack>
    </Box>
  );
}