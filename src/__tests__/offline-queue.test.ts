jest.mock('react-native-toast-message', () => ({
  __esModule: true,
  default: { show: jest.fn() },
}));

jest.mock('@core/services/network.service', () => ({
  networkService: { isConnected: jest.fn() },
}));

jest.mock('@core/services/sync.service', () => ({
  syncService: { queueAction: jest.fn() },
}));

import Toast from 'react-native-toast-message';
import { networkService } from '@core/services/network.service';
import { syncService } from '@core/services/sync.service';
import {
  enqueueIfOffline,
  isOfflineQueued,
  OFFLINE_QUEUED,
} from '@core/services/offline-queue';

describe('offline-queue', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('enqueueIfOffline', () => {
    it('retourne null et n\'empile rien quand l\'appareil est en ligne', () => {
      (networkService.isConnected as jest.Mock).mockReturnValue(true);

      const result = enqueueIfOffline('task.create', { title: 'Nouvelle' });

      expect(result).toBeNull();
      expect(syncService.queueAction).not.toHaveBeenCalled();
      expect(Toast.show).not.toHaveBeenCalled();
    });

    it('empile l\'action et affiche un toast quand l\'appareil est hors ligne', () => {
      (networkService.isConnected as jest.Mock).mockReturnValue(false);
      const payload = { id: 'prj_1', updates: { title: 'Update' } };

      const result = enqueueIfOffline('project.update', payload);

      expect(result).toBe(OFFLINE_QUEUED);
      expect(syncService.queueAction).toHaveBeenCalledWith({
        kind: 'project.update',
        payload,
      });
      expect(Toast.show).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'info' }),
      );
    });
  });

  describe('isOfflineQueued', () => {
    it('identifie correctement le sentinel OFFLINE_QUEUED', () => {
      expect(isOfflineQueued(OFFLINE_QUEUED)).toBe(true);
    });

    it('retourne false pour un resultat metier', () => {
      expect(isOfflineQueued({ id: 'tsk_1', title: 'Test' })).toBe(false);
      expect(isOfflineQueued('chaine')).toBe(false);
      expect(isOfflineQueued(null)).toBe(false);
      expect(isOfflineQueued(undefined)).toBe(false);
    });
  });
});
