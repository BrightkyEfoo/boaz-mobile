import { create } from 'zustand';
import { DataStatus } from '@core/contracts';
import { MOCK_PROJECTS, MOCK_TASKS, MOCK_MEMBERS } from '@core/mock/mock-data';
import { networkService } from '@core/services/network.service';
import { cacheService } from '@core/services/cache.service';

interface DashboardData {
  readonly activeProjectCount: number;
  readonly inProgressTaskCount: number;
  readonly memberCount: number;
  readonly completedTaskCount: number;
}

interface DashboardStoreState {
  readonly data: DashboardData | null;
  readonly status: DataStatus;
  readonly error: string | null;
  readonly isSyncing: boolean;
  readonly lastSyncedAt: string | null;

  fetchDashboard: () => Promise<void>;
}

const CACHE_KEY = 'cache_dashboard';

/** Store Zustand pour les donnees agregees du tableau de bord */
export const useDashboardStore = create<DashboardStoreState>((set) => ({
  data: null,
  status: 'idle',
  error: null,
  isSyncing: false,
  lastSyncedAt: null,

  fetchDashboard: async () => {
    set({ status: 'loading', error: null });

    try {
      if (!networkService.isConnected()) {
        const cached = cacheService.get<DashboardData>(CACHE_KEY);
        if (cached) {
          set({
            data: cached.data,
            status: 'offline',
            lastSyncedAt: cached.cachedAt,
          });
          return;
        }
        set({ status: 'offline', error: 'Aucune donnee en cache' });
        return;
      }

      await new Promise((resolve) => setTimeout(resolve, 500));

      const dashboardData: DashboardData = {
        activeProjectCount: MOCK_PROJECTS.filter(
          (project) => project.status === 'actif',
        ).length,
        inProgressTaskCount: MOCK_TASKS.filter(
          (task) => task.status === 'en_cours',
        ).length,
        memberCount: MOCK_MEMBERS.length,
        completedTaskCount: MOCK_TASKS.filter(
          (task) => task.status === 'terminee',
        ).length,
      };

      cacheService.set(CACHE_KEY, dashboardData);

      set({
        data: dashboardData,
        status: 'success',
        lastSyncedAt: new Date().toISOString(),
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Erreur inconnue';
      set({ status: 'error', error: message });
    }
  },
}));
