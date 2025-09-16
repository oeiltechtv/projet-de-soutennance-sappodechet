import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Box, CircularProgress, Typography, Button } from '@mui/material';

// Fix des icônes Leaflet
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Icône de localisation GPS avec symbole de cible
const userLocationIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60" width="60" height="60">
      <!-- Cercle extérieur pulsant -->
      <circle cx="30" cy="30" r="28" fill="#4285F4" fill-opacity="0.15" stroke="#4285F4" stroke-width="2">
        <animate attributeName="r" values="25;30;25" dur="2s" repeatCount="indefinite"/>
        <animate attributeName="fill-opacity" values="0.15;0.05;0.15" dur="2s" repeatCount="indefinite"/>
      </circle>
      
      <!-- Cercle principal bleu -->
      <circle cx="30" cy="30" r="18" fill="#4285F4" stroke="#ffffff" stroke-width="4"/>
      
      <!-- Cible de localisation -->
      <g stroke="#ffffff" stroke-width="2" fill="none">
        <!-- Cercles concentriques -->
        <circle cx="30" cy="30" r="12"/>
        <circle cx="30" cy="30" r="8"/>
        <circle cx="30" cy="30" r="4"/>
      </g>
      
      <!-- Croix de visée -->
      <g stroke="#ffffff" stroke-width="3">
        <line x1="30" y1="15" x2="30" y2="22"/>
        <line x1="30" y1="38" x2="30" y2="45"/>
        <line x1="15" y1="30" x2="22" y2="30"/>
        <line x1="38" y1="30" x2="45" y2="30"/>
      </g>
      
      <!-- Point central -->
      <circle cx="30" cy="30" r="2" fill="#ffffff"/>
      
      <!-- Icône de localisation -->
      <path d="M26 26l8 0 0 8 -8 0z" fill="none" stroke="#ffffff" stroke-width="1"/>
      <path d="M28 28l4 0 0 4 -4 0z" fill="#ffffff"/>
    </svg>
  `),
  iconSize: [60, 60],
  iconAnchor: [30, 30],
  popupAnchor: [0, -30],
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  shadowSize: [75, 75],
  shadowAnchor: [25, 75]
});

// Icône personnalisée pour les marqueurs normaux
const normalMarkerIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="32" height="32">
      <circle cx="12" cy="12" r="10" fill="#FF0000" stroke="#ffffff" stroke-width="3"/>
      <circle cx="12" cy="12" r="6" fill="#ffffff"/>
      <circle cx="12" cy="12" r="2" fill="#FF0000"/>
    </svg>
  `),
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -16],
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  shadowSize: [41, 41],
  shadowAnchor: [13, 41]
});

interface LeafletMapWrapperProps {
  center: [number, number];
  zoom?: number;
  height?: string | number;
  onMapClick?: (lat: number, lng: number) => void;
  markers?: Array<{
    id: string;
    lat: number;
    lng: number;
    isUserLocation?: boolean;
  }>;
}

// Gestionnaire global des cartes
class MapContainerManager {
  private static instance: MapContainerManager;
  private activeMaps = new Map<string, L.Map>();
  private activeContainers = new Set<string>();

  static getInstance(): MapContainerManager {
    if (!MapContainerManager.instance) {
      MapContainerManager.instance = new MapContainerManager();
    }
    return MapContainerManager.instance;
  }

  createMap(containerId: string, container: HTMLElement, options: L.MapOptions): L.Map | null {
    try {
      // Nettoyer le conteneur existant s'il y en a un
      this.cleanupContainer(containerId);
      
      // Vérifier que le conteneur est valide
      if (!container || !container.parentNode) {
        console.warn(`⚠️ Conteneur invalide pour ${containerId}`);
        return null;
      }

      console.log(`🗺️ Création carte: ${containerId}`);
      
      // Créer la carte
      const map = L.map(container, {
        ...options,
        // Options pour éviter les conflits
        closePopupOnClick: false,
        trackResize: true,
        tap: false // Désactiver tap pour éviter les conflits mobiles
      });

      // Ajouter la couche de tuiles
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
        minZoom: 1
      }).addTo(map);

      // Enregistrer la carte
      this.activeMaps.set(containerId, map);
      this.activeContainers.add(containerId);

      return map;
    } catch (error) {
      console.error(`❌ Erreur création carte ${containerId}:`, error);
      return null;
    }
  }

  cleanupContainer(containerId: string): void {
    try {
      const existingMap = this.activeMaps.get(containerId);
      if (existingMap) {
        console.log(`🧹 Nettoyage carte: ${containerId}`);
        
        // Nettoyer tous les layers
        existingMap.eachLayer((layer) => {
          try {
            existingMap.removeLayer(layer);
          } catch (e) {
            console.warn('⚠️ Erreur suppression layer:', e);
          }
        });

        // Nettoyer les événements
        existingMap.off();
        
        // Supprimer la carte
        existingMap.remove();
        
        // Retirer des registres
        this.activeMaps.delete(containerId);
      }
      
      this.activeContainers.delete(containerId);
    } catch (error) {
      console.warn(`⚠️ Erreur nettoyage ${containerId}:`, error);
    }
  }

  getMap(containerId: string): L.Map | undefined {
    return this.activeMaps.get(containerId);
  }

  cleanupAll(): void {
    console.log('🧹 Nettoyage global des cartes');
    Array.from(this.activeContainers).forEach(id => this.cleanupContainer(id));
  }
}

export default function LeafletMapWrapper({
  center,
  zoom = 13,
  height = '100%',
  onMapClick,
  markers = []
}: LeafletMapWrapperProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const containerIdRef = useRef(`leaflet-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);
  const isMountedRef = useRef(true);

  const manager = MapContainerManager.getInstance();

  // Initialisation de la carte
  useEffect(() => {
    if (!containerRef.current || !isMountedRef.current) return;

    const initializeMap = () => {
      try {
        const map = manager.createMap(containerIdRef.current, containerRef.current!, {
          center: center,
          zoom: zoom,
          zoomControl: true,
          attributionControl: true
        });

        if (!map || !isMountedRef.current) return;

        mapRef.current = map;

        // Ajouter les événements
        if (onMapClick) {
          map.on('click', (e: L.LeafletMouseEvent) => {
            onMapClick(e.latlng.lat, e.latlng.lng);
          });
        }

        // Délai pour éviter les conflits d'initialisation
        setTimeout(() => {
          if (isMountedRef.current) {
            setIsReady(true);
            setError(null);
          }
        }, 100);

      } catch (err: any) {
        console.error('❌ Erreur initialisation carte:', err);
        if (isMountedRef.current) {
          setError('Erreur lors de l\'initialisation de la carte');
        }
      }
    };

    // Délai d'initialisation pour éviter les conflits
    const initTimeout = setTimeout(initializeMap, 50);

    return () => {
      clearTimeout(initTimeout);
    };
  }, [center, zoom, onMapClick, manager]);

  // Mise à jour des marqueurs
  useEffect(() => {
    if (!mapRef.current || !isReady || !isMountedRef.current) return;

    try {
      // Supprimer les anciens marqueurs
      markersRef.current.forEach(marker => {
        try {
          mapRef.current?.removeLayer(marker);
        } catch (e) {
          console.warn('⚠️ Erreur suppression marqueur:', e);
        }
      });
      markersRef.current = [];

      // Ajouter les nouveaux marqueurs
      markers.forEach(markerData => {
        try {
          console.log(`🔍 Création marqueur:`, {
            id: markerData.id,
            lat: markerData.lat,
            lng: markerData.lng,
            isUserLocation: markerData.isUserLocation
          });
          
          const marker = L.marker([markerData.lat, markerData.lng], {
            icon: markerData.isUserLocation ? userLocationIcon : normalMarkerIcon
          });
          
          if (markerData.isUserLocation) {
            console.log('📍 Marqueur de localisation utilisateur créé avec icône GPS');
          }
          
          marker.addTo(mapRef.current!);
          markersRef.current.push(marker);
        } catch (e) {
          console.warn('⚠️ Erreur ajout marqueur:', e);
        }
      });
    } catch (error) {
      console.warn('⚠️ Erreur mise à jour marqueurs:', error);
    }
  }, [markers, isReady]);

  // Mise à jour du centre
  useEffect(() => {
    if (!mapRef.current || !isReady || !isMountedRef.current) return;

    try {
      mapRef.current.setView(center, zoom, { animate: true });
    } catch (error) {
      console.warn('⚠️ Erreur mise à jour centre:', error);
    }
  }, [center, zoom, isReady]);

  // Nettoyage au démontage
  useEffect(() => {
    isMountedRef.current = true;
    
    return () => {
      isMountedRef.current = false;
      manager.cleanupContainer(containerIdRef.current);
      mapRef.current = null;
      markersRef.current = [];
    };
  }, [manager]);

  const handleRetry = () => {
    setError(null);
    setIsReady(false);
    manager.cleanupContainer(containerIdRef.current);
    
    // Réinitialiser après un délai
    setTimeout(() => {
      if (isMountedRef.current && containerRef.current) {
        const map = manager.createMap(containerIdRef.current, containerRef.current, {
          center: center,
          zoom: zoom
        });
        
        if (map) {
          mapRef.current = map;
          if (onMapClick) {
            map.on('click', (e: L.LeafletMouseEvent) => {
              onMapClick(e.latlng.lat, e.latlng.lng);
            });
          }
          setIsReady(true);
        }
      }
    }, 200);
  };

  if (error) {
    return (
      <Box 
        sx={{ 
          height, 
          width: '100%', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          bgcolor: 'grey.100',
          border: '1px solid',
          borderColor: 'grey.300',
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
            onClick={handleRetry}
          >
            Réessayer
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ height, width: '100%', position: 'relative' }}>
      {!isReady && (
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 1000
          }}
        >
          <CircularProgress />
        </Box>
      )}
      
      <div
        ref={containerRef}
        style={{
          height: '100%',
          width: '100%',
          zIndex: isReady ? 1 : 0
        }}
      />
    </Box>
  );
}
