import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, Outlet } from 'react-router-dom';
import { Box, CircularProgress, Typography } from '@mui/material';
import { useAuth, UserRole } from '../context/AuthContext';

interface ProtectedProps {
  allowedRoles?: string[];
  children?: React.ReactNode;
  checkActiveStatus?: boolean;
  showUnauthorizedPage?: boolean;
  redirectTo?: string;
  loadingMessage?: string;
}

const Unauthorized = () => (
  <Box
    display="flex"
    flexDirection="column"
    justifyContent="center"
    alignItems="center"
    minHeight="80vh"
    textAlign="center"
    p={3}
  >
    <Typography variant="h4" color="error" gutterBottom>
      Accès refusé
    </Typography>
    <Typography variant="body1">
      Vous n'avez pas les autorisations nécessaires pour accéder à cette page.
    </Typography>
  </Box>
);

export default function Protected({
  allowedRoles,
  children,
  checkActiveStatus = true,
  showUnauthorizedPage = false,
  loadingMessage = 'Chargement...',
  redirectTo = '/connexion'
}: ProtectedProps) {
  const { isAuthenticated, user, loading, hasRole } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    // Ne rien faire pendant le chargement initial
    if (loading) {
      setIsAuthorized(null);
      return;
    }

    const checkAuthorization = () => {
      // 1. Vérifier si l'utilisateur est authentifié
      if (!isAuthenticated) {
        console.log('Non authentifié, redirection vers:', redirectTo);
        setTimeout(() => {
          navigate(redirectTo, {
            state: { from: location },
            replace: true
          });
        }, 0);
        return false;
      }

      // 2. Vérifier le statut actif si nécessaire
      if (checkActiveStatus && user?.actif === false) {
        console.log('Compte inactif, déconnexion forcée');
        // Forcer la déconnexion au lieu de rediriger vers /connexion pour éviter la boucle
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user_data');
        navigate('/connexion?error=compte_inactif', { replace: true });
        return false;
      }

      // 3. Vérifier les rôles
      if (allowedRoles && allowedRoles.length > 0) {
        const hasRequiredRole = hasRole(allowedRoles as UserRole[]);
        
        if (!hasRequiredRole) {
          console.log('Rôle non autorisé');
          if (showUnauthorizedPage) {
            setIsAuthorized(false);
            return false;
          }
          
          // Redirection vers une page par défaut selon le rôle
          const defaultRoute = user?.role === 'admin' ? '/admin' : 
                             user?.role === 'agent' ? '/espace-agent/signalements' : 
                             '/espace-citoyen/tableau-de-bord';
          
          console.log(`Redirection par défaut pour ${user?.role} vers:`, defaultRoute);
          
          // Utiliser setTimeout pour éviter les conflits de navigation
          setTimeout(() => {
            navigate(defaultRoute, { 
              replace: true,
              state: { from: location }
            });
          }, 0);
          return false;
        }
      }

      // Si toutes les vérifications passent
      setIsAuthorized(true);
      return true;
    };

    // Appeler la fonction de vérification
    checkAuthorization();
  }, [isAuthenticated, user, loading, allowedRoles, checkActiveStatus, hasRole, navigate, redirectTo, showUnauthorizedPage, location]);

  // Pendant le chargement
  if (loading || isAuthorized === null) {
    return (
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '60vh' 
      }}>
        <CircularProgress />
        {loadingMessage && (
          <Typography variant="body1" sx={{ ml: 2 }}>
            {loadingMessage}
          </Typography>
        )}
      </Box>
    );
  }

  // Si non autorisé et qu'on doit afficher la page d'erreur
  if (!isAuthorized && showUnauthorizedPage) {
    return <Unauthorized />;
  }

  // Si tout est bon, on affiche le contenu
  return <>{children || <Outlet />}</>;
}

// Composants protégés spécifiques (inchangés)
export const AdminProtected = (props: Omit<ProtectedProps, 'allowedRoles'>) => (
  <Protected 
    {...props} 
    allowedRoles={['admin']} 
    loadingMessage="Vérification des droits administrateur..."
  />
);

export const AgentProtected = (props: Omit<ProtectedProps, 'allowedRoles'>) => (
  <Protected 
    {...props} 
    allowedRoles={['agent', 'admin']} 
    loadingMessage="Vérification des droits agent..."
  />
);

export const CitoyenProtected = (props: Omit<ProtectedProps, 'allowedRoles'>) => (
  <Protected 
    {...props} 
    allowedRoles={['citoyen', 'agent', 'admin']} 
    loadingMessage="Vérification de votre session..."
  />
);