/* Mock MMKV avec un store en memoire pour tester le round-trip */
jest.mock('react-native-mmkv', () => {
  const store = new Map<string, string>();
  return {
    MMKV: jest.fn().mockImplementation(() => ({
      set: (key: string, value: string) => store.set(key, value),
      getString: (key: string) => store.get(key),
      delete: (key: string) => store.delete(key),
      clearAll: () => store.clear(),
      contains: (key: string) => store.has(key),
    })),
  };
});

import { cacheService } from '@core/services/cache.service';

describe('CacheService', () => {
  beforeEach(() => {
    cacheService.clearAll();
  });

  describe('set puis get', () => {
    it('retourne les donnees avec un horodatage au format ISO', () => {
      const payload = { title: 'Projet A', status: 'actif' };
      cacheService.set('project_1', payload);

      const cached = cacheService.get<typeof payload>('project_1');

      expect(cached?.data).toEqual(payload);
      expect(cached?.cachedAt).toMatch(
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/,
      );
    });

    it('retourne null pour une cle inexistante', () => {
      expect(cacheService.get('inexistant')).toBeNull();
    });

    it('ecrase l\'entree precedente lors d\'un nouveau set', () => {
      cacheService.set('key', { version: 1 });
      cacheService.set('key', { version: 2 });

      const cached = cacheService.get<{ version: number }>('key');
      expect(cached?.data.version).toBe(2);
    });
  });

  describe('remove', () => {
    it('supprime une entree existante', () => {
      cacheService.set('key', 'value');
      expect(cacheService.has('key')).toBe(true);

      cacheService.remove('key');
      expect(cacheService.has('key')).toBe(false);
      expect(cacheService.get('key')).toBeNull();
    });
  });

  describe('clearAll', () => {
    it('vide toutes les entrees du cache', () => {
      cacheService.set('a', 1);
      cacheService.set('b', 2);
      cacheService.set('c', 3);

      cacheService.clearAll();

      expect(cacheService.has('a')).toBe(false);
      expect(cacheService.has('b')).toBe(false);
      expect(cacheService.has('c')).toBe(false);
    });
  });

  describe('has', () => {
    it('retourne true quand la cle existe', () => {
      cacheService.set('key', 'value');
      expect(cacheService.has('key')).toBe(true);
    });

    it('retourne false quand la cle n\'existe pas', () => {
      expect(cacheService.has('missing')).toBe(false);
    });
  });
});
