// services/auth.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ErrorHandler } from '../utils/error-handler';
import { authApi } from './api';

export class AuthService {
  static async login(username: string, password: string) {
    try {
      const response = await authApi.login({ username, password });
      
      // Vérification de la structure de la réponse
      const { data } = response;
      if (!data || !data.token) {
        throw new Error('Format de réponse invalide');
      }

      // S'assurer que les données utilisateur ne sont pas null
      const userData = data.user || {};
      
      // Stockage des données
      await this.setSession({
        token: data.token,
        user: userData
      });

      return data;
    } catch (error: any) {
      // Gestion plus détaillée des erreurs
      if (error.response?.status === 401) {
        throw new Error('Identifiants invalides');
      }
      ErrorHandler.handle(error, 'login');
      throw error;
    }
  }

  private static async setSession(data: { token: string; user: any }) {
    try {
      const userDataString = JSON.stringify(data.user || {});

      // Stockage sécurisé des tokens
      await TokenManager.storeTokens(data.token);

      await AsyncStorage.multiSet([
        ['userToken', data.token],
        ['userData', userDataString],
        ['userType', data.user.type || ''],
        ['userId', data.user.id?.toString() || '']
      ]);
    } catch (error) {
      console.error('Erreur lors du stockage des données:', error);
      throw error;
    }
  }

  static async getUserData() {
    const data = await AsyncStorage.getItem('userData');
    return data ? JSON.parse(data) : null;
  }


  static async logout() {
    try {
      // Récupérer le token avant de le supprimer
      const token = await AsyncStorage.getItem('userToken');
      
      if (token) {
        // Appeler l'API de déconnexion
        try {
          await authApi.logout();
        } catch (error) {
          console.warn('Erreur lors de la déconnexion côté serveur:', error);
          // On continue la déconnexion locale même si l'API échoue
        }
      }
      
      // Nettoyer les données locales
      await this.clearSession();
      
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
      throw error;
    }
  }

  private static async clearSession() {
    try {
      // Nettoyer les tokens sécurisés
      await TokenManager.clearTokens();

      await AsyncStorage.multiRemove(['userToken', 'userData', 'userType', 'userId']);
    } catch (error) {
      console.error('Erreur lors du nettoyage de la session:', error);
      throw error;
    }
  }
}
