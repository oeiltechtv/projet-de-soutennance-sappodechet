import React, { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
// @ts-ignore
import 'leaflet.heat';
import { Box, CircularProgress, Typography, Button, Paper, Chip } from '@mui/material';
import api from '../api/client';

// Fix des icônes Leaflet
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface SafeHeatMapProps {
  height?: string | number;
  showLegend?: boolean;
}

interface SignalementData {
  _id: string;
  lieu: string;
  quartier: string;
  typeDechet: string;
  statut: string;
  latitude: number;
  longitude: number;
  createdAt: string;
}

// Gestionnaire global des cartes pour éviter les conflits
class MapManager {
  private static instance: MapManager;
  private activeMaps: Map<string, L.Map> = new Map();
  private mapCounter = 0;

  static getInstance(): MapManager {
    if (!MapManager.instance) {
      MapManager.instance = new MapManager();
    }
    return MapManager.instance;
  }

  createMap(container: HTMLElement): { map: L.Map; id: string } {
    const mapId = `heatmap-${++this.mapCounter}`;
    
    // Nettoyer le conteneur
    container.innerHTML = '';
    
    try {
      const map = L.map(container, {
        center: [9.6412, -13.5784], // Conakry, Guinée
        zoom: 11,
        zoomControl: true,
        attributionControl: true
      });

      // Ajouter la couche de tuiles
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19
      }).addTo(map);

      this.activeMaps.set(mapId, map);
      console.log('🗺️ Carte créée avec ID:', mapId);
      
      return { map, id: mapId };
    } catch (error) {
      console.error('❌ Erreur création carte:', error);
      throw error;
    }
  }

  removeMap(mapId: string): void {
    const map = this.activeMaps.get(mapId);
    if (map) {
      try {
        map.remove();
        this.activeMaps.delete(mapId);
        console.log('🗺️ Carte supprimée:', mapId);
      } catch (error) {
        console.error('❌ Erreur suppression carte:', error);
      }
    }
  }

  cleanup(): void {
    this.activeMaps.forEach((map, id) => {
      this.removeMap(id);
    });
  }
}

const SafeHeatMap: React.FC<SafeHeatMapProps> = ({ height = '500px', showLegend = true }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<{ map: L.Map; id: string } | null>(null);
  const heatLayerRef = useRef<any>(null);
  const markersRef = useRef<L.Layer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [signalements, setSignalements] = useState<SignalementData[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    enAttente: 0,
    enCours: 0,
    resolu: 0
  });

  // Charger les données des signalements
  const loadSignalements = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🔍 Chargement des signalements pour la heatmap...');
      const response = await api.get('/api/signalements');
      console.log('📡 Réponse API signalements:', response);
      
      let data = response.data;
      if (data && data.data) data = data.data;
      if (!Array.isArray(data)) data = [];
      
      console.log('📊 Données brutes signalements:', data.length, 'éléments');
      
      // Filtrer les signalements avec coordonnées valides
      const validSignalements = data.filter((s: SignalementData) => 
        s.latitude && s.longitude && 
        typeof s.latitude === 'number' && 
        typeof s.longitude === 'number' &&
        s.latitude !== 0 && s.longitude !== 0
      );
      
      console.log('✅ Signalements avec coordonnées valides:', validSignalements.length);
      console.log('🗺️ Exemples de coordonnées:', validSignalements.slice(0, 3).map((s: SignalementData) => ({
        id: s._id,
        lat: s.latitude,
        lng: s.longitude,
        lieu: s.lieu
      })));
      
      setSignalements(validSignalements);
      
      // Calculer les statistiques
      const stats = {
        total: validSignalements.length,
        enAttente: validSignalements.filter((s: SignalementData) => s.statut === 'en_attente').length,
        enCours: validSignalements.filter((s: SignalementData) => s.statut === 'en_cours').length,
        resolu: validSignalements.filter((s: SignalementData) => s.statut === 'resolu').length
      };
      setStats(stats);
      
      console.log('📈 Statistiques calculées:', stats);
      
    } catch (error) {
      console.error('❌ Erreur chargement signalements:', error);
      setError('Impossible de charger les données de la carte de chaleur');
    } finally {
      setLoading(false);
    }
  }, []);

  // Nettoyer les marqueurs existants
  const clearMarkers = useCallback(() => {
    if (mapInstanceRef.current?.map) {
      markersRef.current.forEach(marker => {
        try {
          mapInstanceRef.current!.map.removeLayer(marker);
        } catch (error) {
          console.error('Erreur suppression marqueur:', error);
        }
      });
      markersRef.current = [];
    }
  }, []);

  // Initialiser la carte
  useEffect(() => {
    if (!mapRef.current) return;

    const initMap = async () => {
      try {
        const mapManager = MapManager.getInstance();
        const mapInstance = mapManager.createMap(mapRef.current!);
        mapInstanceRef.current = mapInstance;
        
        // Charger les données
        await loadSignalements();
      } catch (error) {
        console.error('❌ Erreur initialisation carte:', error);
        setError('Erreur lors de l\'initialisation de la carte');
        setLoading(false);
      }
    };

    // Délai pour éviter les conflits DOM
    const timer = setTimeout(initMap, 100);

    return () => {
      clearTimeout(timer);
      clearMarkers();
      
      if (mapInstanceRef.current) {
        const mapManager = MapManager.getInstance();
        mapManager.removeMap(mapInstanceRef.current.id);
        mapInstanceRef.current = null;
      }
    };
  }, [loadSignalements, clearMarkers]);

  // Mettre à jour la heatmap quand les données changent
  useEffect(() => {
    if (!mapInstanceRef.current?.map) {
      console.log('⚠️ Carte non initialisée - attente...');
      return;
    }
    
    if (!signalements.length) {
      console.log('⚠️ Aucun signalement à afficher sur la heatmap');
      // Nettoyer la heatmap existante s'il n'y a pas de données
      if (heatLayerRef.current) {
        mapInstanceRef.current.map.removeLayer(heatLayerRef.current);
        heatLayerRef.current = null;
      }
      clearMarkers();
      return;
    }

    console.log('🔥 Création de la heatmap avec', signalements.length, 'signalements');

    try {
      // Supprimer l'ancienne couche de chaleur
      if (heatLayerRef.current) {
        mapInstanceRef.current.map.removeLayer(heatLayerRef.current);
        heatLayerRef.current = null;
      }

      // Nettoyer les marqueurs existants
      clearMarkers();

      // Préparer les données pour la heatmap
      const heatData = signalements.map(s => {
        let intensity = 0.5;
        
        if (s.statut === 'en_attente') intensity += 0.4;
        else if (s.statut === 'en_cours') intensity += 0.2;
        else if (s.statut === 'resolu') intensity -= 0.2;
        
        const daysSinceCreated = (Date.now() - new Date(s.createdAt).getTime()) / (1000 * 60 * 60 * 24);
        if (daysSinceCreated > 7) intensity += 0.3;
        else if (daysSinceCreated > 3) intensity += 0.1;
        
        if (s.typeDechet === 'dangereux') intensity += 0.3;
        else if (s.typeDechet === 'plastique') intensity += 0.2;
        else if (s.typeDechet === 'metal') intensity += 0.1;
        
        return [s.latitude, s.longitude, Math.min(1, Math.max(0.1, intensity))];
      });

      console.log('🌡️ Données heatmap préparées:', heatData.slice(0, 3));

      // Vérifier si leaflet.heat est disponible
      if (!(L as any).heatLayer) {
        console.error('❌ leaflet.heat plugin non disponible');
        setError('Plugin de carte de chaleur non chargé');
        return;
      }

      // Créer la couche de chaleur
      const heatLayer = (L as any).heatLayer(heatData, {
        radius: 25,
        blur: 15,
        maxZoom: 17,
        gradient: {
          0.0: '#00ff00',
          0.3: '#ffff00',
          0.6: '#ff8000',
          1.0: '#ff0000'
        }
      });

      heatLayer.addTo(mapInstanceRef.current.map);
      heatLayerRef.current = heatLayer;
      console.log('✅ Heatmap ajoutée à la carte');

      // Ajouter des marqueurs pour les signalements non résolus
      const newMarkers: L.Layer[] = [];
      signalements
        .filter(s => s.statut !== 'resolu')
        .forEach(s => {
          const color = s.statut === 'en_attente' ? '#ff4444' : '#ff8800';
          const marker = L.circleMarker([s.latitude, s.longitude], {
            radius: 6,
            fillColor: color,
            color: '#fff',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.8
          });
          
          marker.bindPopup(`
            <div>
              <strong>${s.lieu}, ${s.quartier}</strong><br/>
              Type: ${s.typeDechet}<br/>
              Statut: ${s.statut}<br/>
              Date: ${new Date(s.createdAt).toLocaleDateString('fr-FR')}
            </div>
          `);
          
          marker.addTo(mapInstanceRef.current!.map);
          newMarkers.push(marker);
        });
      
      markersRef.current = newMarkers;
      console.log('📍 Marqueurs ajoutés:', newMarkers.length);

    } catch (error) {
      console.error('❌ Erreur mise à jour heatmap:', error);
      setError('Erreur lors de la mise à jour de la carte');
    }
  }, [signalements, clearMarkers]);

  if (loading) {
    return (
      <Box 
        sx={{ 
          height, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          bgcolor: 'grey.100',
          borderRadius: 1
        }}
      >
        <Box textAlign="center">
          <CircularProgress />
          <Typography variant="body2" sx={{ mt: 2 }}>
            Chargement de la carte de chaleur...
          </Typography>
        </Box>
      </Box>
    );
  }

  if (error) {
    return (
      <Box 
        sx={{ 
          height, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          bgcolor: 'grey.100',
          borderRadius: 1
        }}
      >
        <Box textAlign="center">
          <Typography color="error" gutterBottom>
            {error}
          </Typography>
          <Button 
            variant="outlined" 
            size="small" 
            onClick={loadSignalements}
          >
            Réessayer
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <Box>
      {showLegend && (
        <Paper sx={{ p: 2, mb: 2 }}>
          <Typography variant="h6" gutterBottom>
            Carte de chaleur des déchets 🗺️
          </Typography>
          
          <Box display="flex" gap={2} flexWrap="wrap" alignItems="center" mb={2}>
            <Chip 
              label={`Total: ${stats.total}`} 
              color="default" 
              size="small" 
            />
            <Chip 
              label={`En attente: ${stats.enAttente}`} 
              color="error" 
              size="small" 
            />
            <Chip 
              label={`En cours: ${stats.enCours}`} 
              color="warning" 
              size="small" 
            />
            <Chip 
              label={`Résolus: ${stats.resolu}`} 
              color="success" 
              size="small" 
            />
          </Box>
          
          <Box display="flex" gap={3} alignItems="center" flexWrap="wrap">
            <Box display="flex" alignItems="center" gap={1}>
              <Box 
                sx={{ 
                  width: 20, 
                  height: 20, 
                  bgcolor: '#00ff00', 
                  borderRadius: '50%' 
                }} 
              />
              <Typography variant="caption">Zone propre</Typography>
            </Box>
            <Box display="flex" alignItems="center" gap={1}>
              <Box 
                sx={{ 
                  width: 20, 
                  height: 20, 
                  bgcolor: '#ffff00', 
                  borderRadius: '50%' 
                }} 
              />
              <Typography variant="caption">Pollution modérée</Typography>
            </Box>
            <Box display="flex" alignItems="center" gap={1}>
              <Box 
                sx={{ 
                  width: 20, 
                  height: 20, 
                  bgcolor: '#ff8000', 
                  borderRadius: '50%' 
                }} 
              />
              <Typography variant="caption">Pollution élevée</Typography>
            </Box>
            <Box display="flex" alignItems="center" gap={1}>
              <Box 
                sx={{ 
                  width: 20, 
                  height: 20, 
                  bgcolor: '#ff0000', 
                  borderRadius: '50%' 
                }} 
              />
              <Typography variant="caption">Zone très polluée</Typography>
            </Box>
          </Box>
        </Paper>
      )}
      
      <Box
        ref={mapRef}
        sx={{
          height,
          width: '100%',
          borderRadius: 1,
          overflow: 'hidden',
          border: '1px solid',
          borderColor: 'divider'
        }}
      />
    </Box>
  );
};

export default SafeHeatMap;
