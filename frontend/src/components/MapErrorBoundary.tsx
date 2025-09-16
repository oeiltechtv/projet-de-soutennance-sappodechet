import React, { Component, ReactNode } from 'react';
import { Box, Typography, Button, Alert } from '@mui/material';
import { RefreshRounded } from '@mui/icons-material';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: any;
}

export default class MapErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error: Error): State {
    // Mettre à jour l'état pour afficher l'interface de secours au prochain rendu
    return {
      hasError: true,
      error,
      errorInfo: null
    };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    // Capturer spécifiquement les erreurs Leaflet
    const isLeafletError = error.message?.includes('_leaflet_events') || 
                          error.message?.includes('removeChild') ||
                          error.message?.includes('Leaflet') ||
                          error.stack?.includes('leaflet');

    console.error('🗺️ Erreur de carte capturée:', {
      error: error.message,
      stack: error.stack,
      isLeafletError,
      componentStack: errorInfo.componentStack
    });

    this.setState({
      hasError: true,
      error,
      errorInfo
    });

    // Nettoyer les conteneurs de carte orphelins
    this.cleanupOrphanedMapContainers();
  }

  cleanupOrphanedMapContainers = () => {
    try {
      // Nettoyer tous les conteneurs Leaflet orphelins
      const leafletContainers = document.querySelectorAll('.leaflet-container');
      leafletContainers.forEach((container, index) => {
        try {
          // Vérifier si le conteneur a une instance de carte
          const mapInstance = (container as any)._leaflet_map;
          if (mapInstance) {
            console.log(`🧹 Nettoyage conteneur Leaflet ${index}`);
            
            // Nettoyer les layers
            mapInstance.eachLayer?.((layer: any) => {
              try {
                if (layer && typeof layer.remove === 'function') {
                  layer.remove();
                }
              } catch (e) {
                console.warn('⚠️ Erreur nettoyage layer:', e);
              }
            });

            // Nettoyer les événements
            if (mapInstance.off) {
              mapInstance.off();
            }

            // Supprimer la carte
            if (mapInstance.remove) {
              mapInstance.remove();
            }
          }
        } catch (e) {
          console.warn(`⚠️ Erreur nettoyage conteneur ${index}:`, e);
        }
      });
    } catch (e) {
      console.warn('⚠️ Erreur lors du nettoyage global:', e);
    }
  };

  handleRetry = () => {
    // Nettoyer avant de réessayer
    this.cleanupOrphanedMapContainers();
    
    // Réinitialiser l'état
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null
    });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <Box
          sx={{
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            p: 3,
            bgcolor: 'grey.50',
            border: '1px solid',
            borderColor: 'grey.300',
            borderRadius: 1
          }}
        >
          <Alert severity="error" sx={{ mb: 2, maxWidth: 400 }}>
            <Typography variant="h6" gutterBottom>
              Erreur de carte
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Une erreur s'est produite lors du chargement de la carte. 
              Cela peut être dû à un conflit de navigation.
            </Typography>
          </Alert>

          <Button
            variant="contained"
            startIcon={<RefreshRounded />}
            onClick={this.handleRetry}
            sx={{ mb: 2 }}
          >
            Recharger la carte
          </Button>

          <Typography variant="caption" color="text.secondary" textAlign="center">
            Si le problème persiste, actualisez la page entière
          </Typography>

          {process.env.NODE_ENV === 'development' && this.state.error && (
            <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.100', borderRadius: 1, maxWidth: 500 }}>
              <Typography variant="caption" color="error" component="pre" sx={{ fontSize: '0.75rem' }}>
                {this.state.error.message}
              </Typography>
            </Box>
          )}
        </Box>
      );
    }

    return this.props.children;
  }
}
