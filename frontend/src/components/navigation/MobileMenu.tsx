import { Drawer, List, ListItem, ListItemIcon, ListItemText, Divider, Box, Avatar, Typography, Button, useTheme, IconButton } from '@mui/material';
import { Close as CloseIcon, Person as PersonIcon, ExitToApp as LogoutIcon } from '@mui/icons-material';
import { User } from '../../context/AuthContext';
import NotificationBell from '../NotificationBell';

interface NavItem {
  path: string;
  label: string;
  icon?: React.ReactNode;
}

interface MobileMenuProps {
  /**
   * Si le menu est ouvert
   */
  open: boolean;
  
  /**
   * Fonction de fermeture du menu
   */
  onClose: () => void;
  
  /**
   * Éléments de navigation à afficher
   */
  navItems: NavItem[];
  
  /**
   * Si l'utilisateur est connecté
   */
  isAuthenticated: boolean;
  
  /**
   * Fonction de déconnexion
   */
  onLogout: () => void;
  
  /**
   * Fonction de navigation
   */
  onNavigate: (path: string) => void;
  
  /**
   * Chemin actuel
   */
  currentPath: string;
  
  /**
   * Données de l'utilisateur connecté
   */
  user: User | null;
}

/**
 * Composant de menu latéral pour la navigation mobile
 */
const MobileMenu = ({
  open,
  onClose,
  navItems,
  isAuthenticated,
  onLogout,
  onNavigate,
  currentPath,
  user,
}: MobileMenuProps) => {
  const theme = useTheme();
  
  const handleItemClick = (path: string) => {
    onNavigate(path);
    onClose();
  };
  
  const getInitials = (name?: string) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };
  
  return (
    <Drawer
      anchor="left"
      open={open}
      onClose={onClose}
      ModalProps={{
        keepMounted: true, // Meilleure performance sur mobile
      }}
      sx={{
        '& .MuiDrawer-paper': {
          width: '80%',
          maxWidth: 320,
          boxSizing: 'border-box',
        },
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          bgcolor: 'background.paper',
        }}
      >
        {/* En-tête du menu */}
        <Box
          sx={{
            p: 2,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: `1px solid ${theme.palette.divider}`,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Box 
              component="img"
              src="/logo.png"
              alt="Logo"
              sx={{ 
                height: 32, 
                width: 'auto',
                mr: 1,
              }}
            />
            <Typography variant="h6" color="primary">
              SappoDéchet
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {isAuthenticated && <NotificationBell />}
            <IconButton onClick={onClose} edge="end">
              <CloseIcon />
            </IconButton>
          </Box>
        </Box>
        
        {/* Section utilisateur connecté */}
        {isAuthenticated && user && (
          <Box
            sx={{
              p: 2,
              display: 'flex',
              alignItems: 'center',
              borderBottom: `1px solid ${theme.palette.divider}`,
              bgcolor: 'action.hover',
            }}
          >
            <Avatar
              sx={{
                width: 48,
                height: 48,
                mr: 2,
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
              }}
            >
              {getInitials(user.nomComplet)}
            </Avatar>
            <Box>
              <Typography variant="subtitle1" fontWeight="medium">
                {user.nomComplet || 'Utilisateur'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {user.role === 'admin' 
                  ? 'Administrateur' 
                  : user.role === 'agent' 
                    ? 'Agent' 
                    : 'Citoyen'}
              </Typography>
            </Box>
          </Box>
        )}
        
        {/* Liste de navigation */}
        <List sx={{ flexGrow: 1, overflowY: 'auto', py: 0 }}>
          {navItems.map((item) => (
            <ListItem 
              key={item.path}
              onClick={() => handleItemClick(item.path)}
              selected={currentPath === item.path}
              sx={{
                cursor: 'pointer',
                '&:hover': {
                  backgroundColor: 'action.hover',
                },
                '&.Mui-selected': {
                  backgroundColor: 'action.selected',
                  '&:hover': {
                    backgroundColor: 'action.selected',
                  },
                },
              }}
            >
              {item.icon && (
                <ListItemIcon sx={{ minWidth: 40 }}>
                  {item.icon}
                </ListItemIcon>
              )}
              <ListItemText 
                primary={item.label} 
                primaryTypographyProps={{
                  fontWeight: currentPath === item.path ? 'medium' : 'regular',
                }}
              />
            </ListItem>
          ))}
        </List>
        
        {/* Pied de page du menu */}
        <Box sx={{ p: 2, borderTop: `1px solid ${theme.palette.divider}` }}>
          {isAuthenticated ? (
            <Button
              fullWidth
              variant="outlined"
              color="inherit"
              startIcon={<LogoutIcon />}
              onClick={onLogout}
              sx={{
                justifyContent: 'flex-start',
                textTransform: 'none',
                color: 'text.primary',
                borderColor: 'divider',
                '&:hover': {
                  borderColor: 'text.primary',
                  backgroundColor: 'action.hover',
                },
              }}
            >
              Déconnexion
            </Button>
          ) : (
            <>
              <Button
                fullWidth
                variant="outlined"
                color="primary"
                startIcon={<PersonIcon />}
                onClick={() => handleItemClick('/connexion')}
                sx={{
                  mb: 1,
                  justifyContent: 'flex-start',
                  textTransform: 'none',
                }}
              >
                Connexion
              </Button>
              <Button
                fullWidth
                variant="contained"
                color="primary"
                onClick={() => handleItemClick('/inscription')}
                sx={{
                  justifyContent: 'center',
                  textTransform: 'none',
                }}
              >
                Créer un compte
              </Button>
            </>
          )}
        </Box>
      </Box>
    </Drawer>
  );
};

export default MobileMenu;
