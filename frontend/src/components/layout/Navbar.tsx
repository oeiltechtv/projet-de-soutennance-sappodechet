import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  useMediaQuery,
  useTheme,
  Container,
  Avatar
} from '@mui/material';
import {
  Menu as MenuIcon,
  Close as CloseIcon,
  Home,
  ReportProblem,
  Schedule,
  School,
  Login,
  PersonAdd,
  Delete as DeleteIcon
} from '@mui/icons-material';
import NotificationBell from '../NotificationBell';
import { Link, useLocation } from 'react-router-dom';

const navItems = [
  { label: 'Accueil', path: '/', icon: <Home /> },
  { label: 'Signalement', path: '/signaler', icon: <ReportProblem /> },
  { label: 'Planning collecte', path: '/planning', icon: <Schedule /> },
  { label: 'Sensibilisation', path: '/sensibilisation', icon: <School /> }
];

const authItems = [
  { label: 'Connexion', path: '/login', icon: <Login /> },
  { label: 'Inscription', path: '/register', icon: <PersonAdd /> }
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const location = useLocation();

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const Logo = () => (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Avatar sx={{ 
        bgcolor: 'primary.main', 
        width: 40, 
        height: 40,
        '& .MuiSvgIcon-root': { fontSize: '1.5rem' }
      }}>
        <DeleteIcon />
      </Avatar>
      <Typography
        variant="h6"
        component={Link}
        to="/"
        sx={{
          fontWeight: 700,
          color: 'primary.main',
          textDecoration: 'none',
          fontSize: '1.5rem',
          background: 'linear-gradient(45deg, #22c55e, #16a34a)',
          backgroundClip: 'text',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}
      >
        SappoDéchet
      </Typography>
    </Box>
  );

  const NavLinks = ({ mobile = false }) => (
    <Box sx={{ 
      display: 'flex', 
      gap: mobile ? 0 : 1,
      flexDirection: mobile ? 'column' : 'row',
      width: mobile ? '100%' : 'auto'
    }}>
      {navItems.map((item) => (
        mobile ? (
          <ListItem key={item.path} disablePadding>
            <ListItemButton
              component={Link}
              to={item.path}
              selected={location.pathname === item.path}
              onClick={() => setMobileOpen(false)}
              sx={{
                borderRadius: 2,
                mx: 1,
                '&.Mui-selected': {
                  bgcolor: 'primary.50',
                  color: 'primary.main',
                  '& .MuiListItemIcon-root': {
                    color: 'primary.main'
                  }
                }
              }}
            >
              <ListItemIcon sx={{ minWidth: 40 }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          </ListItem>
        ) : (
          <Button
            key={item.path}
            component={Link}
            to={item.path}
            startIcon={item.icon}
            sx={{
              color: location.pathname === item.path ? 'primary.main' : 'text.primary',
              fontWeight: location.pathname === item.path ? 600 : 500,
              bgcolor: location.pathname === item.path ? 'primary.50' : 'transparent',
              '&:hover': {
                bgcolor: 'primary.50',
                color: 'primary.main'
              }
            }}
          >
            {item.label}
          </Button>
        )
      ))}
    </Box>
  );

  const AuthButtons = ({ mobile = false }) => (
    <Box sx={{ 
      display: 'flex', 
      gap: mobile ? 0 : 1,
      flexDirection: mobile ? 'column' : 'row',
      width: mobile ? '100%' : 'auto'
    }}>
      {mobile && (
        <Box sx={{ px: 2, py: 1 }}>
          <Typography variant="overline" color="text.secondary" fontWeight={600}>
            Compte
          </Typography>
        </Box>
      )}
      
      {authItems.map((item) => (
        mobile ? (
          <ListItem key={item.path} disablePadding>
            <ListItemButton
              component={Link}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              sx={{
                borderRadius: 2,
                mx: 1,
                '&:hover': {
                  bgcolor: 'primary.50',
                  color: 'primary.main'
                }
              }}
            >
              <ListItemIcon sx={{ minWidth: 40 }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          </ListItem>
        ) : (
          <Button
            key={item.path}
            component={Link}
            to={item.path}
            variant={item.label === 'Connexion' ? 'outlined' : 'contained'}
            startIcon={item.icon}
            size="small"
          >
            {item.label}
          </Button>
        )
      ))}
      
      {!mobile && (
        <Button
          component={Link}
          to="/signaler"
          variant="contained"
          color="primary"
          size="large"
          startIcon={<ReportProblem />}
          sx={{
            ml: 2,
            background: 'linear-gradient(45deg, #22c55e, #16a34a)',
            '&:hover': {
              background: 'linear-gradient(45deg, #16a34a, #15803d)'
            }
          }}
        >
          Signaler maintenant
        </Button>
      )}
    </Box>
  );

  const drawer = (
    <Box sx={{ width: 280 }}>
      <Box sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        p: 2,
        borderBottom: 1,
        borderColor: 'divider'
      }}>
        <Logo />
        <IconButton onClick={handleDrawerToggle}>
          <CloseIcon />
        </IconButton>
      </Box>
      
      <List sx={{ px: 1, py: 2 }}>
        <NavLinks mobile />
        <Box sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
          <AuthButtons mobile />
        </Box>
        
        <Box sx={{ mt: 2, px: 2 }}>
          <Button
            component={Link}
            to="/signaler"
            variant="contained"
            fullWidth
            size="large"
            startIcon={<ReportProblem />}
            onClick={() => setMobileOpen(false)}
            sx={{
              background: 'linear-gradient(45deg, #22c55e, #16a34a)',
              '&:hover': {
                background: 'linear-gradient(45deg, #16a34a, #15803d)'
              }
            }}
          >
            Signaler maintenant
          </Button>
        </Box>
      </List>
    </Box>
  );

  return (
    <>
      <AppBar 
        position="fixed" 
        elevation={0}
        sx={{ 
          bgcolor: 'background.paper',
          backdropFilter: 'blur(10px)',
          borderBottom: 1,
          borderColor: 'divider'
        }}
      >
        <Container maxWidth="xl">
          <Toolbar sx={{ justifyContent: 'space-between', py: 1 }}>
            <Logo />
            
            {!isMobile && (
              <>
                <NavLinks />
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <NotificationBell />
                  <AuthButtons />
                </Box>
              </>
            )}
            
            {isMobile && (
              <IconButton
                color="inherit"
                aria-label="open drawer"
                edge="start"
                onClick={handleDrawerToggle}
              >
                <MenuIcon />
              </IconButton>
            )}
          </Toolbar>
        </Container>
      </AppBar>
      
      {isMobile && (
        <Drawer
          variant="temporary"
          anchor="right"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            '& .MuiDrawer-paper': {
              bgcolor: 'background.paper'
            }
          }}
        >
          {drawer}
        </Drawer>
      )}
      
      {/* Spacer pour compenser la navbar fixe */}
      <Toolbar />
    </>
  );
}
