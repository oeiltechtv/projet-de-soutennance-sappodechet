import { useCallback } from 'react';
import { AxiosError } from 'axios';

interface ErrorResponse {
  message: string;
  type?: string;
  code?: string;
}

export const useErrorHandler = () => {
  const handleAuthError = useCallback((error: AxiosError<ErrorResponse>) => {
    if (error.response?.status === 401) {
      if (error.response?.data?.type === 'INVALID_PASSWORD') {
        return 'Mot de passe incorrect. Vérifiez votre mot de passe et réessayez.';
      } else if (error.response?.data?.message === 'Identifiants invalides') {
        return 'Aucun compte trouvé avec cet email ou mot de pass incorrect.';
      } else {
        return 'Email ou mot de passe incorrect';
      }
    } else if (error.response?.status === 403) {
      return error.response?.data?.message || 'Compte non vérifié ou désactivé';
    } else if (error.response?.data?.message) {
      return error.response.data.message;
    } else if (error.message) {
      return error.message;
    }
    return 'Une erreur est survenue lors de la connexion';
  }, []);

  const handleGenericError = useCallback((error: any) => {
    if (error.response?.data?.message) {
      return error.response.data.message;
    } else if (error.message) {
      return error.message;
    }
    return 'Une erreur inattendue s\'est produite';
  }, []);

  return {
    handleAuthError,
    handleGenericError,
  };
};