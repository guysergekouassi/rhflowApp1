import * as Crypto from 'expo-crypto';

// Types pour les APIs de chiffrement
interface CryptoKey {}
interface CryptoDigestAlgorithm {}

// Clé de chiffrement (en production, utiliser une clé générée dynamiquement)
const ENCRYPTION_KEY = 'rhflow-secure-key-2024'; // À remplacer par une vraie gestion de clés

export class SecureStorage {
  private static generateKey(): Promise<Crypto.CryptoKey> {
    return Crypto.importKey(
      ENCRYPTION_KEY,
      {
        name: 'AES-GCM',
        length: 256
      },
      false,
      ['encrypt', 'decrypt']
    );
  }

  static async encryptData(data: string): Promise<string> {
    try {
      const key = await this.generateKey();
      const iv = Crypto.getRandomBytes(12); // Vecteur d'initialisation

      const encrypted = await Crypto.encrypt(
        'AES-GCM',
        key,
        iv,
        new TextEncoder().encode(data)
      );

      // Combiner IV et données chiffrées
      const combined = new Uint8Array(iv.length + encrypted.length);
      combined.set(iv);
      combined.set(encrypted, iv.length);

      // Convertir en base64 pour le stockage
      return btoa(String.fromCharCode(...combined));
    } catch (error) {
      console.error('Erreur lors du chiffrement:', error);
      throw new Error('Échec du chiffrement des données');
    }
  }

  static async decryptData(encryptedData: string): Promise<string> {
    try {
      const key = await this.generateKey();

      // Convertir depuis base64
      const combined = new Uint8Array(
        atob(encryptedData).split('').map(char => char.charCodeAt(0))
      );

      // Extraire IV et données chiffrées
      const iv = combined.slice(0, 12);
      const encrypted = combined.slice(12);

      const decrypted = await Crypto.decrypt(
        'AES-GCM',
        key,
        iv,
        encrypted
      );

      return new TextDecoder().decode(decrypted);
    } catch (error) {
      console.error('Erreur lors du déchiffrement:', error);
      throw new Error('Échec du déchiffrement des données');
    }
  }

  static async hashPassword(password: string): Promise<string> {
    try {
      const hashed = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        password
      );
      return hashed;
    } catch (error) {
      console.error('Erreur lors du hashage:', error);
      throw new Error('Échec du hashage du mot de passe');
    }
  }

  static generateSecureToken(length: number = 32): string {
    const bytes = Crypto.getRandomBytes(length);
    return Array.from(bytes)
      .map(byte => byte.toString(16).padStart(2, '0'))
      .join('');
  }

  static async storeSecureData(key: string, data: any): Promise<void> {
    try {
      const jsonData = JSON.stringify(data);
      const encryptedData = await this.encryptData(jsonData);

      // Utiliser AsyncStorage ou SecureStore selon les besoins
      // Pour l'instant, on utilise localStorage (web) ou AsyncStorage (mobile)
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(`secure_${key}`, encryptedData);
      } else {
        // Pour React Native, utiliser AsyncStorage
        const AsyncStorage = require('@react-native-async-storage/async-storage').default;
        await AsyncStorage.setItem(`secure_${key}`, encryptedData);
      }
    } catch (error) {
      console.error('Erreur lors du stockage sécurisé:', error);
      throw new Error('Échec du stockage des données sensibles');
    }
  }

  static async retrieveSecureData(key: string): Promise<any> {
    try {
      let encryptedData: string | null = null;

      if (typeof window !== 'undefined' && window.localStorage) {
        encryptedData = localStorage.getItem(`secure_${key}`);
      } else {
        const AsyncStorage = require('@react-native-async-storage/async-storage').default;
        encryptedData = await AsyncStorage.getItem(`secure_${key}`);
      }

      if (!encryptedData) {
        return null;
      }

      const decryptedData = await this.decryptData(encryptedData);
      return JSON.parse(decryptedData);
    } catch (error) {
      console.error('Erreur lors de la récupération sécurisée:', error);
      throw new Error('Échec de la récupération des données sensibles');
    }
  }

  static async removeSecureData(key: string): Promise<void> {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.removeItem(`secure_${key}`);
      } else {
        const AsyncStorage = require('@react-native-async-storage/async-storage').default;
        await AsyncStorage.removeItem(`secure_${key}`);
      }
    } catch (error) {
      console.error('Erreur lors de la suppression sécurisée:', error);
      throw new Error('Échec de la suppression des données sensibles');
    }
  }
}

// Utilitaires pour la gestion des tokens
export class TokenManager {
  private static readonly TOKEN_KEY = 'auth_token';
  private static readonly REFRESH_TOKEN_KEY = 'refresh_token';

  static async storeTokens(accessToken: string, refreshToken?: string): Promise<void> {
    await SecureStorage.storeSecureData(this.TOKEN_KEY, { accessToken, refreshToken });
  }

  static async getTokens(): Promise<{ accessToken: string; refreshToken?: string } | null> {
    return await SecureStorage.retrieveSecureData(this.TOKEN_KEY);
  }

  static async clearTokens(): Promise<void> {
    await SecureStorage.removeSecureData(this.TOKEN_KEY);
  }

  static async isTokenExpired(token: string): Promise<boolean> {
    try {
      // Décoder le JWT pour vérifier l'expiration (sans vérification de signature côté client)
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Math.floor(Date.now() / 1000);
      return payload.exp < currentTime;
    } catch (error) {
      console.error('Erreur lors de la vérification du token:', error);
      return true; // Considérer comme expiré en cas d'erreur
    }
  }
}
