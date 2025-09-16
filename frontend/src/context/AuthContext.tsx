import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import api from '../api/client';

export type UserRole = 'citoyen' | 'agent' | 'admin';

export interface User {
  _id: string;
  email: string;
  role: UserRole;
  nomComplet: string;
  telephone?: string;
  adresse?: string;
  quartier?: string;
  photoProfil?: string;
  actif?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  connexion: (email: string, password: string) => Promise<User>;
  inscription: (userData: any) => Promise<User>;
  register: (userData: { nomComplet: string; email: string; password: string; quartier?: string }) => Promise<User>;
  deconnexion: () => void;
  refreshUserData: () => Promise<void>;
  hasRole: (roles: UserRole | UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_KEY = 'auth_token';
const USER_KEY = 'user_data';

// Vérifier expiration JWT
const isTokenExpired = (token: string): boolean => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    if (!payload.exp) return false;
    return payload.exp * 1000 < Date.now();
  } catch (e) {
    return true;
  }
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => {
    const storedUser = localStorage.getItem(USER_KEY);
    return storedUser ? JSON.parse(storedUser) : null;
  });

  const [token, setToken] = useState<string | null>(() => {
    const storedToken = localStorage.getItem(TOKEN_KEY);
    if (storedToken && !isTokenExpired(storedToken)) {
      api.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
      return storedToken;
    }
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    return null;
  });

  const [loading, setLoading] = useState<boolean>(true);

  // Met à jour le token
  const updateToken = useCallback((newToken: string | null) => {
    if (newToken) {
      api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
      localStorage.setItem(TOKEN_KEY, newToken);
      setToken(newToken);
    } else {
      delete api.defaults.headers.common['Authorization'];
      localStorage.removeItem(TOKEN_KEY);
      setToken(null);
    }
  }, []);

  // Charger utilisateur
  const loadUser = useCallback(async (): Promise<User | null> => {
    if (!token) return null;
    try {
      const response = await api.get('/api/auth/moi');
      const userData = response.data.user;
      localStorage.setItem(USER_KEY, JSON.stringify(userData));
      setUser(userData);
      return userData;
    } catch (error) {
      console.error('Erreur chargement utilisateur:', error);
      return null;
    }
  }, [token]);

  // Vérifier auth au démarrage
  useEffect(() => {
    const checkAuth = async () => {
      try {
        if (token && !isTokenExpired(token)) {
          await loadUser();
        } else {
          updateToken(null);
          setUser(null);
        }
      } catch (error) {
        console.error('Erreur vérification auth:', error);
        updateToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, [token, updateToken, loadUser]);

  // Connexion
  const connexion = async (email: string, password: string): Promise<User> => {
    try {
      setLoading(true);
      const response = await api.post('/api/auth/connexion', { email, password });

      // On récupère le token quel que soit son nom
      const tokenFromApi =
        response.data.accessToken ||
        response.data.auth_token ||
        response.data.token;

      if (!tokenFromApi) {
        throw new Error("Aucun token reçu du serveur");
      }

      const userData = response.data.user;
      updateToken(tokenFromApi);
      localStorage.setItem(USER_KEY, JSON.stringify(userData));
      setUser(userData);

      return userData;
    } catch (error: any) {
      console.error('Erreur connexion:', error);
      
      // Ne pas modifier l'état si c'est une erreur d'authentification
      if (error.response?.status !== 401 && error.response?.status !== 403) {
        updateToken(null);
        setUser(null);
      }
      
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Inscription
  const inscription = async (userData: any): Promise<User> => {
    try {
      setLoading(true);
      const headers = userData instanceof FormData ? {} : { 'Content-Type': 'application/json' };
      const response = await api.post('/api/auth/inscription', userData, { headers });

      // L'inscription ne connecte pas automatiquement l'utilisateur
      // Il faut d'abord vérifier l'email
      const newUser = response.data.user;
      
      // Ne pas stocker de token ni connecter l'utilisateur
      // L'utilisateur devra vérifier son email puis se connecter
      
      return newUser;
    } catch (error) {
      console.error("Erreur inscription:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Fonction register simplifiée
  const register = async (userData: { nomComplet: string; email: string; password: string; quartier?: string }): Promise<User> => {
    return inscription(userData as any);
  };

  // Déconnexion
  const deconnexion = useCallback(() => {
    updateToken(null);
    localStorage.removeItem(USER_KEY);
    setUser(null);
    // Éviter window.location.href qui peut causer des problèmes
  }, [updateToken]);

  // Rafraîchir user
  const refreshUserData = useCallback(async (): Promise<void> => {
    if (token) {
      await loadUser();
    }
  }, [token, loadUser]);

  // Vérifier rôle
  const hasRole = useCallback((roles: UserRole | UserRole[]): boolean => {
    if (!user) return false;
    const requiredRoles = Array.isArray(roles) ? roles : [roles];
    return requiredRoles.includes(user.role);
  }, [user]);

  // Intercepteur Axios pour gérer l'expiration du token
  useEffect(() => {
    const responseInterceptor = api.interceptors.response.use(
      (response) => response,
      (error) => {
        // Si le token a expiré (401), déconnecter automatiquement
        if (error.response?.status === 401 && token) {
          console.log('🔒 Token expiré, déconnexion automatique');
          deconnexion();
          // Rediriger vers la page de connexion
          window.location.href = '/connexion';
        }
        return Promise.reject(error);
      }
    );
    return () => {
      api.interceptors.response.eject(responseInterceptor);
    };
  }, [token, deconnexion]);

  const value = {
    user,
    token,
    isAuthenticated: !!user,
    loading,
    connexion,
    inscription,
    register,
    deconnexion,
    refreshUserData,
    hasRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth doit être utilisé dans AuthProvider");
  }
  return context;
};
