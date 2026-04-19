jest.mock('react-native-toast-message', () => ({
  __esModule: true,
  default: { show: jest.fn() },
}));

jest.mock('@core/services/cache.service', () => {
  const memory = new Map<string, unknown>();
  return {
    cacheService: {
      get: <T>(key: string) => {
        const data = memory.get(key) as T | undefined;
        return data !== undefined ? { data, cachedAt: 'mock' } : null;
      },
      set: <T>(key: string, data: T) => memory.set(key, data),
      remove: (key: string) => memory.delete(key),
      clearAll: () => memory.clear(),
      has: (key: string) => memory.has(key),
      __reset: () => memory.clear(),
    },
  };
});

jest.mock('@core/services/network.service', () => ({
  networkService: {
    isConnected: jest.fn().mockReturnValue(true),
    addListener: jest.fn(() => jest.fn()),
  },
}));

jest.mock('@core/mock/project.repository.mock', () => ({
  projectRepository: {
    create: jest.fn().mockResolvedValue({ id: 'prj_new' }),
    update: jest.fn().mockResolvedValue({ id: 'prj_1' }),
    delete: jest.fn().mockResolvedValue(undefined),
    addMember: jest.fn().mockResolvedValue({ id: 'prj_1' }),
    removeMember: jest.fn().mockResolvedValue({ id: 'prj_1' }),
  },
}));

jest.mock('@core/mock/task.repository.mock', () => ({
  taskRepository: {
    create: jest.fn().mockResolvedValue({ id: 'tsk_new' }),
    update: jest.fn().mockResolvedValue({ id: 'tsk_1' }),
    delete: jest.fn().mockResolvedValue(undefined),
  },
}));

import { syncService } from '@core/services/sync.service';
import { cacheService } from '@core/services/cache.service';
import { projectRepository } from '@core/mock/project.repository.mock';
import { taskRepository } from '@core/mock/task.repository.mock';

type TestQueryClient = { invalidateQueries: jest.Mock };

describe('SyncService', () => {
  let queryClient: TestQueryClient;

  beforeEach(() => {
    jest.clearAllMocks();
    (cacheService as unknown as { __reset: () => void }).__reset();
    queryClient = { invalidateQueries: jest.fn() };
    syncService.initialize(queryClient as never);
  });

  describe('queueAction', () => {
    it('ajoute une action a la file avec un id et un timestamp generes', () => {
      syncService.queueAction({
        kind: 'task.create',
        payload: { title: 'Nouvelle tache' },
      });

      const pending = syncService.getPendingActions();
      expect(pending).toHaveLength(1);
      expect(pending[0]).toMatchObject({
        kind: 'task.create',
        payload: { title: 'Nouvelle tache' },
      });
      expect(pending[0]!.id).toMatch(/^pa_/);
      expect(pending[0]!.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    });

    it('conserve l\'ordre FIFO des insertions', () => {
      syncService.queueAction({ kind: 'task.create', payload: { n: 1 } });
      syncService.queueAction({ kind: 'task.update', payload: { n: 2 } });
      syncService.queueAction({ kind: 'task.delete', payload: { n: 3 } });

      const pending = syncService.getPendingActions();
      expect(pending.map((a) => a.kind)).toEqual([
        'task.create',
        'task.update',
        'task.delete',
      ]);
    });
  });

  describe('syncPendingActions', () => {
    it('ne fait rien si la file est vide', async () => {
      await syncService.syncPendingActions();

      expect(projectRepository.create).not.toHaveBeenCalled();
      expect(taskRepository.create).not.toHaveBeenCalled();
    });

    it('rejoue chaque action en appelant le bon repository dans l\'ordre FIFO', async () => {
      syncService.queueAction({
        kind: 'task.create',
        payload: { title: 'Premiere' },
      });
      syncService.queueAction({
        kind: 'project.update',
        payload: { id: 'prj_1', updates: { title: 'Mis a jour' } },
      });
      syncService.queueAction({
        kind: 'project.addMember',
        payload: { projectId: 'prj_1', memberId: 'mbr_2' },
      });

      await syncService.syncPendingActions();

      expect(taskRepository.create).toHaveBeenCalledWith({ title: 'Premiere' });
      expect(projectRepository.update).toHaveBeenCalledWith('prj_1', {
        title: 'Mis a jour',
      });
      expect(projectRepository.addMember).toHaveBeenCalledWith('prj_1', 'mbr_2');
    });

    it('vide la file apres un cycle reussi', async () => {
      syncService.queueAction({ kind: 'task.delete', payload: { id: 'tsk_1' } });
      await syncService.syncPendingActions();

      expect(syncService.getPendingActions()).toHaveLength(0);
    });

    it('conserve l\'action qui a echoue et toutes les suivantes', async () => {
      (taskRepository.update as jest.Mock).mockRejectedValueOnce(
        new Error('serveur indisponible'),
      );

      syncService.queueAction({ kind: 'task.create', payload: { n: 1 } });
      syncService.queueAction({ kind: 'task.update', payload: { n: 2 } });
      syncService.queueAction({ kind: 'task.delete', payload: { n: 3 } });

      await syncService.syncPendingActions();

      /* La premiere est appliquee, la seconde echoue, la troisieme n'est jamais tentee */
      expect(taskRepository.create).toHaveBeenCalledTimes(1);
      expect(taskRepository.update).toHaveBeenCalledTimes(1);
      expect(taskRepository.delete).not.toHaveBeenCalled();

      const pending = syncService.getPendingActions();
      expect(pending).toHaveLength(2);
      expect(pending.map((a) => a.kind)).toEqual(['task.update', 'task.delete']);
    });

    it('invalide les queries concernees apres synchronisation', async () => {
      syncService.queueAction({
        kind: 'project.addMember',
        payload: { projectId: 'prj_1', memberId: 'mbr_2' },
      });
      syncService.queueAction({
        kind: 'task.create',
        payload: { title: 'A' },
      });

      await syncService.syncPendingActions();

      const invalidatedKeys = queryClient.invalidateQueries.mock.calls.map(
        ([arg]) => (arg as { queryKey: string[] }).queryKey[0],
      );

      expect(invalidatedKeys).toEqual(
        expect.arrayContaining([
          'projects',
          'projectMembers',
          'tasks',
          'projectTasks',
        ]),
      );
    });
  });

  describe('dispatch par kind', () => {
    const cases: Array<{
      kind: string;
      payload: Record<string, unknown>;
      verify: () => void;
    }> = [
      {
        kind: 'project.create',
        payload: { title: 'Nouveau' },
        verify: () =>
          expect(projectRepository.create).toHaveBeenCalledWith({
            title: 'Nouveau',
          }),
      },
      {
        kind: 'project.delete',
        payload: { id: 'prj_7' },
        verify: () =>
          expect(projectRepository.delete).toHaveBeenCalledWith('prj_7'),
      },
      {
        kind: 'project.removeMember',
        payload: { projectId: 'prj_1', memberId: 'mbr_3' },
        verify: () =>
          expect(projectRepository.removeMember).toHaveBeenCalledWith(
            'prj_1',
            'mbr_3',
          ),
      },
    ];

    it.each(cases)('dispatche $kind vers la bonne methode', async ({ kind, payload, verify }) => {
      syncService.queueAction({ kind: kind as never, payload });
      await syncService.syncPendingActions();
      verify();
    });
  });
});
