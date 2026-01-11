// utils/cache-manager.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

interface CacheConfig {
  key: string;
  duration: number; // en minutes
}

export class CacheManager {
  static async set(config: CacheConfig, data: any) {
    const cacheData = {
      data,
      timestamp: Date.now(),
      expiresIn: config.duration * 60 * 1000
    };

    try {
      await AsyncStorage.setItem(
        config.key,
        JSON.stringify(cacheData)
      );
    } catch (error) {
      console.error('Cache storage error:', error);
    }
  }

  static async get(config: CacheConfig) {
    try {
      const cached = await AsyncStorage.getItem(config.key);
      if (!cached) return null;

      const { data, timestamp, expiresIn } = JSON.parse(cached);
      const now = Date.now();

      if (now - timestamp > expiresIn) {
        await AsyncStorage.removeItem(config.key);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Cache retrieval error:', error);
      return null;
    }
  }

  static async clear(key?: string) {
    try {
      if (key) {
        await AsyncStorage.removeItem(key);
      } else {
        await AsyncStorage.clear();
      }
    } catch (error) {
      console.error('Cache clear error:', error);
    }
  }
}