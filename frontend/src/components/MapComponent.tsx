import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Box, CircularProgress } from '@mui/material';

// Fix des icônes Leaflet
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

// Icône personnalisée pour la position utilisateur
const userLocationIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="32" height="32">
      <circle cx="12" cy="12" r="10" fill="#4285F4" stroke="#ffffff" stroke-width="3"/>
      <circle cx="12" cy="12" r="6" fill="#ffffff"/>
      <circle cx="12" cy="12" r="2" fill="#4285F4"/>
    </svg>
  `),
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -16],
  shadowUrl: markerShadow,
  shadowSize: [41, 41],
  shadowAnchor: [13, 41]
});

interface MapComponentProps {
  center?: [number, number];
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

// Pour gérer les clics sur la carte
function MapClickHandler({ onMapClick }: { onMapClick?: (lat: number, lng: number) => void }) {
  useMapEvents({
    click: (e) => onMapClick && onMapClick(e.latlng.lat, e.latlng.lng),
  });
  return null;
}

// Pour recentrer la carte automatiquement
function MapUpdater({ position }: { position: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    if (position) map.setView(position, map.getZoom(), { animate: true });
  }, [position, map]);
  return null;
}

export default function MapComponent({
  center = [9.64, -13.58],
  zoom = 7,
  height = '100%',
  onMapClick,
  markers = []
}: MapComponentProps) {
  const [isReady, setIsReady] = useState(false);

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

      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        whenReady={() => setIsReady(true)}
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapClickHandler onMapClick={onMapClick} />

        {markers.map((marker, index) => (
          <Marker
            key={`${marker.id}-${marker.lat}-${marker.lng}-${index}`}
            position={[marker.lat, marker.lng]}
            icon={marker.isUserLocation ? userLocationIcon : undefined}
          />
        ))}

        {center && <MapUpdater position={center} />}
      </MapContainer>
    </Box>
  );
}
