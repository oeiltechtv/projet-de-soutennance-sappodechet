import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Box, Drawer, List, ListItem, ListItemIcon, ListItemText, Toolbar, AppBar, Typography, Button, Divider } from '@mui/material';
import { useAuth } from '../../context/AuthContext';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import ReportIcon from '@mui/icons-material/Report';
import BarChartIcon from '@mui/icons-material/BarChart';
import MapIcon from '@mui/icons-material/Map';
import SettingsIcon from '@mui/icons-material/Settings';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';

const drawerWidth = 240;

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { deconnexion, user } = useAuth();

  const menuItems = [
    { text: 'Tableau de bord', icon: <DashboardIcon />, path: '/admin' },
    { text: 'Utilisateurs', icon: <PeopleIcon />, path: '/admin/utilisateurs' },
    { text: 'Signalements', icon: <ReportIcon />, path: '/admin/signalements' },
    { text: 'Statistiques', icon: <BarChartIcon />, path: '/admin/statistiques' },
    { text: 'Carte', icon: <MapIcon />, path: '/admin/carte' },
    { text: 'Paramètres', icon: <SettingsIcon />, path: '/admin/parametres' },
  ];

  const handleLogout = () => {
    deconnexion();
    navigate('/connexion');
  };

  return (
    <Box sx={{ display: 'flex' }}>
      {/* Barre d'en-tête */}
      <AppBar 
        position="fixed" 
        sx={{ 
          zIndex: (theme) => theme.zIndex.drawer + 1,
          backgroundColor: 'white',
          color: 'primary.main',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}
      >
        <Toolbar>
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
            Administration - {user?.nomComplet}
          </Typography>
          <Button 
            color="inherit" 
            onClick={handleLogout}
            startIcon={<ExitToAppIcon />}
            sx={{ textTransform: 'none' }}
          >
            Déconnexion
          </Button>
        </Toolbar>
      </AppBar>

      {/* Barre latérale */}
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          [`& .MuiDrawer-paper`]: { 
            width: drawerWidth, 
            boxSizing: 'border-box',
            borderRight: 'none',
            boxShadow: '2px 0 10px rgba(0,0,0,0.05)'
          },
        }}
      >
        <Toolbar /> {/* Pour l'espace sous la barre d'outils */}
        <Box sx={{ overflow: 'auto', mt: 2 }}>
          <List>
            {menuItems.map((item) => (
              <ListItem 
                button 
                key={item.text} 
                onClick={() => navigate(item.path)}
                selected={location.pathname === item.path}
                sx={{
                  borderRadius: '0 24px 24px 0',
                  mx: 1,
                  '&.Mui-selected': {
                    backgroundColor: 'primary.light',
                    color: 'primary.main',
                    '&:hover': {
                      backgroundColor: 'primary.light',
                    },
                    '& .MuiListItemIcon-root': {
                      color: 'primary.main',
                    },
                  },
                  '&:hover': {
                    backgroundColor: 'action.hover',
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 40 }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText 
                  primary={item.text} 
                  primaryTypographyProps={{
                    fontWeight: location.pathname === item.path ? 'bold' : 'normal'
                  }}
                />
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>

      {/* Contenu principal */}
      <Box 
        component="main" 
        sx={{ 
          flexGrow: 1, 
          p: 3,
          backgroundColor: '#f5f7fa',
          minHeight: '100vh'
        }}
      >
        <Toolbar /> {/* Pour l'espace sous la barre d'outils */}
        <Box sx={{ 
          backgroundColor: 'white', 
          borderRadius: 2, 
          p: 3,
          boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
        }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
