import React, { useEffect, useRef, useState, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Box, CircularProgress, Typography, Button } from '@mui/material';
import MapErrorBoundary from './MapErrorBoundary';

export default function SafeMapContainer({
  center,
  zoom = 13,
  height = '100%',
  onMapClick,
  markers = []
}: SafeMapContainerProps) {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const containerIdRef = useRef(`map-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);
  const isMountedRef = useRef(true);
  
  // Hook de nettoyage
  useMapCleanup(containerIdRef.current);
  
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const handleMapReady = useCallback(() => {
    if (isMountedRef.current) {
      setIsReady(true);
      setError(null);
    }
  }, []);

  const handleMapError = useCallback((err: any) => {
    console.error('❌ Erreur de carte:', err);
    if (isMountedRef.current) {
      setError('Erreur lors du chargement de la carte');
    }
  }, []);

  if (error) {
    return (
      <MapErrorBoundary>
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
              onClick={() => {
                setError(null);
                setIsReady(false);
              }}
            >
              Réessayer
            </Button>
          </Box>
        </Box>
      </MapErrorBoundary>
    );
  }

  return (
    <MapErrorBoundary>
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

        <MapContainer
          key={containerIdRef.current}
          center={center}
          zoom={zoom}
          style={{ height: '100%', width: '100%' }}
          whenReady={handleMapReady}
          whenCreated={(map) => {
            console.log(`🗺️ Carte créée: ${containerIdRef.current}`);
          }}
        >
          <MapInitializer containerId={containerIdRef.current} />
          
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            errorTileUrl="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjU2IiBoZWlnaHQ9IjI1NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjU2IiBoZWlnaHQ9IjI1NiIgZmlsbD0iI2VlZSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LWZhbWlseT0ibW9ub3NwYWNlIiBmb250LXNpemU9IjE0cHgiIGZpbGw9IiM5OTkiPkVycmV1cjwvdGV4dD48L3N2Zz4="
          />

          <MapClickHandler onMapClick={onMapClick} />
          <MapUpdater position={center} />

          {markers.map((marker, index) => (
            <Marker
              key={`${marker.id}-${marker.lat}-${marker.lng}-${index}`}
              position={[marker.lat, marker.lng]}
              icon={marker.isUserLocation ? userLocationIcon : undefined}
            />
          ))}
        </MapContainer>
      </Box>
    </MapErrorBoundary>
  );
}
