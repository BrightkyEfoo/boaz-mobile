import { create } from 'zustand';
import { cacheService } from '@core/services/cache.service';

interface ProfileStoreState {
  readonly notificationsEnabled: boolean;

  toggleNotifications: () => void;
  clearCache: () => void;
}

/** Store Zustand pour les preferences du profil utilisateur */
export const useProfileStore = create<ProfileStoreState>((set) => ({
  notificationsEnabled: true,

  toggleNotifications: () =>
    set((state) => ({
      notificationsEnabled: !state.notificationsEnabled,
    })),

  clearCache: () => {
    cacheService.clearAll();
  },
}));
