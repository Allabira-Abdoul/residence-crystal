import { HttpErrorResponse } from '@angular/common/http';

export function getApiErrorMessage(err: unknown, isFr: boolean): string {
  if (!(err instanceof HttpErrorResponse)) {
    return isFr ? 'Une erreur inattendue est survenue.' : 'An unexpected error occurred.';
  }

  const backendError =
    err.error && typeof err.error === 'object' && 'error' in err.error
      ? String((err.error as { error?: unknown }).error ?? '')
      : '';

  switch (err.status) {
    case 0:
      return isFr
        ? 'Impossible de joindre le serveur. Vérifiez votre connexion.'
        : 'Unable to reach the server. Please check your connection.';
    case 400:
    case 422:
      return backendError || (isFr ? 'Requête invalide.' : 'Invalid request.');
    case 401:
      return backendError || (isFr ? 'Session expirée ou non authentifiée.' : 'Session expired or unauthenticated.');
    case 403:
      return backendError || (isFr ? 'Vous n’avez pas les permissions nécessaires.' : 'You do not have permission for this action.');
    case 404:
      return backendError || (isFr ? 'Ressource introuvable.' : 'Resource not found.');
    case 409:
      return backendError || (isFr ? 'Conflit détecté (doublon ou règle métier).' : 'Conflict detected.');
    case 429:
      return isFr
        ? 'Trop de requêtes. Veuillez patienter avant de réessayer.'
        : 'Too many requests. Please try again later.';
    case 500:
    default:
      return isFr
        ? 'Erreur interne du serveur. Veuillez réessayer plus tard.'
        : 'Internal server error. Please try again later.';
  }
}
