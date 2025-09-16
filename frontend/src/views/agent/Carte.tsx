import { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Stack, Typography, Paper, TextField, Button, CircularProgress, Alert, Divider, List, ListItem, ListItemText } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import LeafletMapWrapper from '../../components/LeafletMapWrapper';
import api from '../../api/client';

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

export default function CarteAgent() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reports, setReports] = useState<LocatedReport[]>([]);
  const [focus, setFocus] = useState<[number, number] | undefined>(undefined);
  const [search, setSearch] = useState('');
  const [geoLoading, setGeoLoading] = useState<string | null>(null);
  const isMountedRef = useMemo(() => ({ current: true }), []);
  const mapIdRef = useRef(`carte-agent-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);

  useEffect(() => {
    isMountedRef.current = true;
    
    const loadReports = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const response = await api.get('/api/signalements');
        
        if (!isMountedRef.current) return;
        
        let data = response.data;
        if (data && data.data) data = data.data;
        if (!Array.isArray(data)) data = [];
        
        const reports: LocatedReport[] = data.map((r: any) => ({
          ...r,
          lat: r.latitude,
          lng: r.longitude,
        }));
        
        if (isMountedRef.current) {
          setReports(reports);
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
    return () => { isMountedRef.current = false; };
  }, []);

  const markers = useMemo(() => {
    console.log('🔍 Génération des marqueurs, signalements:', reports.length);
    
    const validMarkers = reports.map(r => {
      // Si pas de coordonnées valides, utiliser des coordonnées par défaut avec décalage
      let lat = r.lat || r.latitude;
      let lng = r.lng || r.longitude;
      
      if (typeof lat !== 'number' || typeof lng !== 'number' || lat === 0 || lng === 0) {
        // Coordonnées par défaut pour Conakry avec décalage aléatoire
        const baseCoords: [number, number] = [9.6412, -13.5784];
        lat = baseCoords[0] + (Math.random() * 0.02 - 0.01);
        lng = baseCoords[1] + (Math.random() * 0.02 - 0.01);
        
        console.log(`📍 Coordonnées par défaut pour "${r.lieu}": [${lat}, ${lng}]`);
      } else {
        console.log(`📍 Coordonnées réelles pour "${r.lieu}": [${lat}, ${lng}]`);
      }
      
      return {
        id: r._id,
        lat: lat,
        lng: lng
      };
    });
    
    console.log('🗺️ Marqueurs générés:', validMarkers.length);
    return validMarkers;
  }, [reports]);

  const handleGeocode = async (r: LocatedReport) => {
    setGeoLoading(r._id);
    
    try {
      // Utiliser des coordonnées par défaut pour Conakry avec un léger décalage aléatoire
      const baseCoords: [number, number] = [9.6412, -13.5784];
      const lat = baseCoords[0] + (Math.random() * 0.02 - 0.01);
      const lng = baseCoords[1] + (Math.random() * 0.02 - 0.01);
      const coords: [number, number] = [lat, lng];
      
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

  const handleMapClick = (lat: number, lng: number) => {
    setFocus([lat, lng]);
  };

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
              <div key={`map-container-agent-${Date.now()}`} style={{ height: '100%', width: '100%' }}>
                <LeafletMapWrapper
                  center={focus || [9.64, -13.58]}
                  zoom={12}
                  height="100%"
                  onMapClick={handleMapClick}
                  markers={markers}
                />
              </div>
            ) : (
              <Box display="flex" justifyContent="center" alignItems="center" height="100%">
                <CircularProgress />
              </Box>
            )}
          </Paper>
        </Box>
        <Box width={{ xs: '100%', md: 420 }}>
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between" mb={1}>
              <TextField
                label="Rechercher (lieu, quartier, type...)"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                size="small"
                fullWidth
              />
              <Button variant="text" onClick={() => navigate('/espace-agent/signalements')}>Voir la liste</Button>
            </Stack>
            <Divider sx={{ my: 1 }} />
            {loading ? (
              <Box display="flex" justifyContent="center" py={4}><CircularProgress /></Box>
            ) : (
              <List sx={{ maxHeight: 430, overflowY: 'auto' }}>
                {filtered.map((r) => (
                  <ListItem key={r._id} alignItems="flex-start" divider secondaryAction={
                    (typeof r.lat === 'number' && typeof r.lng === 'number') ? (
                      <Button size="small" onClick={() => setFocus([r.lat!, r.lng!])}>Voir</Button>
                    ) : (
                      <Button size="small" onClick={() => handleGeocode(r)} disabled={geoLoading === r._id}>
                        {geoLoading === r._id ? <CircularProgress size={16} /> : 'Localiser'}
                      </Button>
                    )
                  }>
                    <ListItemText
                      primary={`${r.lieu}${r.quartier ? `, ${r.quartier}` : ''}`}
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
