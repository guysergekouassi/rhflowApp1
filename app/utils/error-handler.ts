import { router } from 'expo-router';
import Toast from 'react-native-toast-message';

export class ErrorHandler {
  static handle(error: any, context?: string) {
    console.error(`Error in ${context}:`, error);

    let message = 'Une erreur est survenue';
    
    if (error.response) {
      // Erreur de l'API
      switch (error.response.status) {
        case 401:
          message = 'Session expirée. Veuillez vous reconnecter.';
          // Rediriger vers login
          router.replace('/screens/RoleSelection');
          break;
        case 403:
          message = 'Accès non autorisé';
          break;
        case 404:
          message = 'Ressource non trouvée';
          break;
        case 500:
          message = 'Erreur serveur. Veuillez réessayer plus tard.';
          break;
        default:
          message = error.response.data?.message || message;
      }
    } else if (error.request) {
      // Erreur réseau
      message = 'Problème de connexion. Veuillez vérifier votre réseau.';
    }

    Toast.show({
      type: 'error',
      text1: 'Erreur',
      text2: message,
      position: 'bottom'
    });

    return message;
  }
}
