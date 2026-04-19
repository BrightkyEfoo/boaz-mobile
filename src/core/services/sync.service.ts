import type { QueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import {
  PendingAction,
  PendingActionKind,
  CreateProjectInput,
  ProjectContract,
  CreateTaskInput,
  TaskContract,
} from '@core/contracts';
import { projectRepository } from '@core/mock/project.repository.mock';
import { taskRepository } from '@core/mock/task.repository.mock';
import { cacheService } from './cache.service';
import { networkService } from './network.service';

const PENDING_ACTIONS_KEY = 'pending_actions';

type SyncListener = (isSyncing: boolean) => void;

/**
 * Service de synchronisation.
 * Gere une file d'actions hors-ligne et les rejoue dans l'ordre
 * a la reconnexion. Les queries React Query sont invalidees
 * apres un cycle de synchronisation reussi.
 */
class SyncService {
  private listeners: Set<SyncListener> = new Set();
  private isSyncing: boolean = false;
  private queryClient: QueryClient | null = null;

  /** Initialise l'ecoute de reconnexion et memorise le queryClient pour l'invalidation */
  initialize(queryClient: QueryClient): void {
    this.queryClient = queryClient;
    networkService.addListener(async (isConnected: boolean) => {
      if (isConnected) {
        await this.syncPendingActions();
      }
    });
    /* Tente un rejeu si on est deja en ligne au demarrage (actions persistees) */
    if (networkService.isConnected()) {
      void this.syncPendingActions();
    }
  }

  /** Ajoute une action a la file d'attente hors-ligne */
  queueAction(action: Omit<PendingAction, 'id' | 'createdAt'>): void {
    const pendingActions = this.getPendingActions();
    const newAction: PendingAction = {
      ...action,
      id: `pa_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
      createdAt: new Date().toISOString(),
    };
    pendingActions.push(newAction);
    cacheService.set(PENDING_ACTIONS_KEY, pendingActions);
  }

  /** Recupere les actions en attente (ordre FIFO) */
  getPendingActions(): PendingAction[] {
    const cached = cacheService.get<PendingAction[]>(PENDING_ACTIONS_KEY);
    /* Filtre les entrees obsoletes issues d'anciennes versions du schema */
    return (cached?.data ?? []).filter((action) => typeof action?.kind === 'string');
  }

  /**
   * Rejoue chaque action en attente dans l'ordre d'insertion.
   * En cas d'echec on s'arrete et on conserve les actions restantes
   * (y compris celle qui a echoue) pour un rejeu ulterieur.
   */
  async syncPendingActions(): Promise<void> {
    const pendingActions = this.getPendingActions();
    if (pendingActions.length === 0) return;
    if (this.isSyncing) return;

    this.setIsSyncing(true);

    const remaining = [...pendingActions];
    const processedKinds = new Set<PendingActionKind>();
    let successCount = 0;
    let failureMessage: string | null = null;

    while (remaining.length > 0) {
      const action = remaining[0]!;
      try {
        await this.dispatch(action);
        processedKinds.add(action.kind);
        remaining.shift();
        successCount += 1;
        /* Persiste apres chaque action pour reprendre proprement en cas d'interruption */
        cacheService.set(PENDING_ACTIONS_KEY, remaining);
      } catch (error) {
        failureMessage =
          error instanceof Error ? error.message : 'Erreur de synchronisation';
        break;
      }
    }

    if (remaining.length === 0) {
      cacheService.remove(PENDING_ACTIONS_KEY);
    }

    this.invalidateAffectedQueries(processedKinds);
    this.setIsSyncing(false);

    if (successCount > 0 && !failureMessage) {
      Toast.show({
        type: 'success',
        text1: 'Synchronisation terminee',
        text2: `${successCount} action${successCount > 1 ? 's' : ''} appliquee${successCount > 1 ? 's' : ''}`,
      });
    } else if (failureMessage) {
      Toast.show({
        type: 'error',
        text1: 'Synchronisation incomplete',
        text2: failureMessage,
      });
    }
  }

  /** Indique si une synchronisation est en cours */
  getIsSyncing(): boolean {
    return this.isSyncing;
  }

  /** Enregistre un ecouteur de synchronisation */
  addListener(listener: SyncListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private setIsSyncing(value: boolean): void {
    this.isSyncing = value;
    this.listeners.forEach((listener) => listener(value));
  }

  /** Dispatch une action en attente vers la bonne methode de repository */
  private async dispatch(action: PendingAction): Promise<void> {
    switch (action.kind) {
      case 'project.create': {
        await projectRepository.create(action.payload as unknown as CreateProjectInput);
        return;
      }
      case 'project.update': {
        const { id, updates } = action.payload as {
          id: string;
          updates: Partial<ProjectContract>;
        };
        await projectRepository.update(id, updates);
        return;
      }
      case 'project.delete': {
        const { id } = action.payload as { id: string };
        await projectRepository.delete(id);
        return;
      }
      case 'project.addMember': {
        const { projectId, memberId } = action.payload as {
          projectId: string;
          memberId: string;
        };
        await projectRepository.addMember(projectId, memberId);
        return;
      }
      case 'project.removeMember': {
        const { projectId, memberId } = action.payload as {
          projectId: string;
          memberId: string;
        };
        await projectRepository.removeMember(projectId, memberId);
        return;
      }
      case 'task.create': {
        await taskRepository.create(action.payload as unknown as CreateTaskInput);
        return;
      }
      case 'task.update': {
        const { id, updates } = action.payload as {
          id: string;
          updates: Partial<TaskContract>;
        };
        await taskRepository.update(id, updates);
        return;
      }
      case 'task.delete': {
        const { id } = action.payload as { id: string };
        await taskRepository.delete(id);
        return;
      }
    }
  }

  /** Invalide les caches React Query touches par les actions traitees */
  private invalidateAffectedQueries(kinds: ReadonlySet<PendingActionKind>): void {
    const qc = this.queryClient;
    if (!qc) return;

    const touchesProjects = [...kinds].some((kind) => kind.startsWith('project.'));
    const touchesProjectMembers = kinds.has('project.addMember') || kinds.has('project.removeMember');
    const touchesTasks = [...kinds].some((kind) => kind.startsWith('task.'));

    if (touchesProjects) {
      qc.invalidateQueries({ queryKey: ['projects'] });
    }
    if (touchesProjectMembers) {
      qc.invalidateQueries({ queryKey: ['projectMembers'] });
    }
    if (touchesTasks) {
      qc.invalidateQueries({ queryKey: ['tasks'] });
      qc.invalidateQueries({ queryKey: ['projectTasks'] });
    }
  }
}

export const syncService = new SyncService();
