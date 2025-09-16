import { createBrowserRouter, Navigate, Outlet, RouteObject } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { CircularProgress, Box, Typography, Button } from '@mui/material';
import App from './App';
import { AdminProtected, AgentProtected, CitoyenProtected } from './components/Protected';
import ErrorBoundary from './components/ErrorBoundary';

// Composant de chargement
const Loader = () => (
  <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
    <CircularProgress />
  </Box>
);

// Chargement paresseux des composants
const Accueil = lazy(() => import('./views/public/AccueilTailwind'));
const Connexion = lazy(() => import('./views/auth/ConnexionTailwind'));
const Inscription = lazy(() => import('./views/auth/InscriptionTailwind'));
const ForgotPassword = lazy(() => import('./views/auth/ForgotPassword'));
const ResetPassword = lazy(() => import('./views/auth/ResetPassword'));
const Plannings = lazy(() => import('./views/public/PlanningsTailwind'));
const Sensibilisation = lazy(() => import('./views/public/Sensibilisation'));
const Dashboard = lazy(() => import('./views/user/DashboardTailwind'));
const NouveauSignalement = lazy(() => import('./views/user/NouveauSignalementTailwind'));
const MesSignalements = lazy(() => import('./views/user/MesSignalementsTailwind'));
const AdminDashboard = lazy(() => import('./views/admin/DashboardTailwind'));
const Utilisateurs = lazy(() => import('./views/admin/UtilisateursTailwind'));
const Statistiques = lazy(() => import('./views/admin/StatistiquesTailwind'));
const AdminCarte = lazy(() => import('./views/admin/Carte'));
const ListeSignalements = lazy(() => import('./views/agent/ListeSignalementsTailwind'));
const CarteAgent = lazy(() => import('./views/agent/Carte'));
const Classement = lazy(() => import('./views/ClassementTailwind'));

// Layouts avec Suspense et ErrorBoundary
const withSuspense = (Component: React.ComponentType) => (
  <ErrorBoundary>
    <Suspense fallback={<Loader />}>
      <Component />
    </Suspense>
  </ErrorBoundary>
);

// Layouts protégés avec rôles explicites
const CitizenLayout = () => (
  <ErrorBoundary>
    <CitoyenProtected allowedRoles={['citoyen']}>
      <Outlet />
    </CitoyenProtected>
  </ErrorBoundary>
);

const AdminLayout = () => (
  <ErrorBoundary>
    <AdminProtected allowedRoles={['admin']}>
      <Outlet />
    </AdminProtected>
  </ErrorBoundary>
);

const AgentLayout = () => (
  <ErrorBoundary>
    <AgentProtected allowedRoles={['agent']}>
      <Outlet />
    </AgentProtected>
  </ErrorBoundary>
);

// Configuration des routes
const routes: RouteObject[] = [
  {
    path: '/',
    element: <App />,
    children: [
      // Routes publiques
      {
        index: true,
        element: withSuspense(Accueil)
      },
      {
        path: 'connexion',
        element: withSuspense(Connexion)
      },
      {
        path: 'inscription',
        element: withSuspense(Inscription)
      },
      {
        path: 'mot-de-passe-oublie',
        element: withSuspense(ForgotPassword)
      },
      {
        path: 'reset-password/:token',
        element: withSuspense(ResetPassword)
      },
      {
        path: 'plannings',
        element: withSuspense(Plannings)
      },
      {
        path: 'sensibilisation',
        element: withSuspense(Sensibilisation)
      },
      {
        path: 'classement',
        element: withSuspense(Classement)
      },
      
      // Espace citoyen (protégé)
      {
        path: 'espace-citoyen',
        element: <CitizenLayout />,
        children: [
          {
            index: true,
            element: <Navigate to="tableau-de-bord" replace />
          },
          {
            path: 'tableau-de-bord',
            element: withSuspense(Dashboard)
          },
          {
            path: 'mes-signalements',
            element: withSuspense(MesSignalements)
          },
          {
            path: 'nouveau-signalement',
            element: withSuspense(NouveauSignalement)
          },
          {
            path: 'signalement/:id',
            element: <div>Détail du signalement</div>
          }
        ]
      },
      
      // Espace administrateur (protégé)
      {
        path: 'admin',
        element: <AdminLayout />,
        children: [
          {
            index: true,
            element: withSuspense(AdminDashboard)
          },
          {
            path: 'utilisateurs',
            element: withSuspense(Utilisateurs)
          },
          {
            path: 'signalements',
            element: <Suspense fallback={<Loader />}><ListeSignalements adminView={true} /></Suspense>
          },
          {
            path: 'statistiques',
            element: withSuspense(Statistiques)
          },
          {
            path: 'carte',
            element: withSuspense(AdminCarte)
          }
        ]
      },
      
      // Espace agent (protégé)
      {
        path: 'espace-agent',
        element: <AgentLayout />,
        children: [
          {
            index: true,
            element: <Navigate to="signalements" replace />
          },
          {
            path: 'signalements',
            element: <Suspense fallback={<Loader />}><ListeSignalements /></Suspense>
          },
          {
            path: 'carte',
            element: withSuspense(CarteAgent)
          }
        ]
      },
      
      // Redirections rapides
      {
        path: 'dashboard',
        element: (
          <CitoyenProtected allowedRoles={['citoyen']}>
            <Navigate to="/espace-citoyen/tableau-de-bord" replace />
          </CitoyenProtected>
        )
      },
      {
        path: 'agent',
        element: (
          <AgentProtected allowedRoles={['agent']}>
            <Navigate to="/espace-agent/signalements" replace />
          </AgentProtected>
        )
      },
      
      // 404 - Doit être la dernière route
      {
        path: '*',
        element: <Navigate to="/" replace />
      }
    ]
  }
];

// Composant d'erreur personnalisé pour les routes
const RouteErrorBoundary = () => {
  return (
    <Box 
      display="flex" 
      flexDirection="column" 
      justifyContent="center" 
      alignItems="center" 
      minHeight="80vh"
      p={3}
    >
      <Typography variant="h4" color="error" gutterBottom>
        Erreur de navigation
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Une erreur s'est produite lors de la navigation. Retour à l'accueil...
      </Typography>
      <Button 
        variant="contained" 
        onClick={() => window.location.href = '/'}
      >
        Retour à l'accueil
      </Button>
    </Box>
  );
};

// Création du routeur
export const router = createBrowserRouter(routes, {
  future: {
    v7_startTransition: true,
    v7_relativeSpatPath: true,
  },
  // Gérer les erreurs avec un composant personnalisé
  errorElement: <RouteErrorBoundary />
});
