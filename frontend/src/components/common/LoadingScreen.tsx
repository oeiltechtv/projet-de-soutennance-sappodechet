import { Box, CircularProgress, Typography, useTheme } from '@mui/material';

interface LoadingScreenProps {
  /**
   * Affiche l'écran de chargement en plein écran
   * @default false
   */
  fullScreen?: boolean;
  
  /**
   * Message à afficher sous le spinner
   */
  message?: string;
  
  /**
   * Taille du spinner
   * @default 40
   */
  size?: number;
  
  /**
   * Épaisseur du spinner
   * @default 4
   */
  thickness?: number;
  
  /**
   * Hauteur minimale du conteneur
   * @default '200px' pour fullScreen, 'auto' sinon
   */
  minHeight?: string;
}

/**
 * Composant d'écran de chargement personnalisable
 */
const LoadingScreen = ({
  fullScreen = false,
  message = 'Chargement en cours...',
  size = 40,
  thickness = 4,
  minHeight,
  ...props
}: LoadingScreenProps) => {
  const theme = useTheme();
  
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        minHeight: minHeight || (fullScreen ? '100vh' : '200px'),
        backgroundColor: fullScreen ? theme.palette.background.default : 'transparent',
        position: fullScreen ? 'fixed' : 'relative',
        top: 0,
        left: 0,
        zIndex: fullScreen ? theme.zIndex.modal + 1 : 'auto',
        ...(fullScreen && {
          '&::before': {
            content: '""',
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.1)',
            zIndex: -1,
          },
        }),
      }}
      {...props}
    >
      <CircularProgress 
        size={size} 
        thickness={thickness} 
        color="primary" 
        sx={{ mb: message ? 2 : 0 }} 
      />
      {message && (
        <Typography 
          variant="body1" 
          color="textSecondary"
          sx={{ 
            textAlign: 'center',
            maxWidth: '80%',
            mt: 1,
          }}
        >
          {message}
        </Typography>
      )}
    </Box>
  );
};

export default LoadingScreen;
