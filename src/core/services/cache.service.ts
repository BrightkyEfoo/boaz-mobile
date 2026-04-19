import { MMKV } from 'react-native-mmkv';

const storage = new MMKV({ id: 'boaz-cache' });

/**
 * Service de cache local utilisant MMKV.
 * Stocke les donnees avec un horodatage pour la validation de fraicheur.
 * MMKV est 30x plus rapide qu'AsyncStorage grace a son implementation C++ (JSI).
 */
class CacheService {
  /** Sauvegarde des donnees dans le cache avec horodatage */
  set<T>(key: string, data: T): void {
    const cacheEntry = {
      data,
      cachedAt: new Date().toISOString(),
    };
    storage.set(key, JSON.stringify(cacheEntry));
  }

  /** Recupere des donnees depuis le cache */
  get<T>(key: string): { data: T; cachedAt: string } | null {
    const raw = storage.getString(key);
    if (!raw) return null;
    return JSON.parse(raw) as { data: T; cachedAt: string };
  }

  /** Supprime une entree du cache */
  remove(key: string): void {
    storage.delete(key);
  }

  /** Vide entierement le cache */
  clearAll(): void {
    storage.clearAll();
  }

  /** Verifie si une cle existe dans le cache */
  has(key: string): boolean {
    return storage.contains(key);
  }
}

export const cacheService = new CacheService();
