import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  TaskContract,
  CreateTaskInput,
  TaskFilters,
  PaginatedResponse,
} from '@core/contracts';
import { taskRepository } from '@core/mock/task.repository.mock';
import {
  enqueueIfOffline,
  OfflineQueued,
} from '@core/services/offline-queue';

/** Recupere la liste des taches avec filtres optionnels */
export function useTasks(filters?: TaskFilters) {
  return useQuery<PaginatedResponse<TaskContract>>({
    queryKey: ['tasks', filters],
    queryFn: () => taskRepository.getAll(filters),
    staleTime: 5 * 60 * 1000,
  });
}

/** Recupere une tache par son identifiant */
export function useTaskById(taskId: string) {
  return useQuery<TaskContract>({
    queryKey: ['tasks', taskId],
    queryFn: () => taskRepository.getById(taskId),
    enabled: !!taskId,
  });
}

/** Cree une nouvelle tache (ou la met en file si hors-ligne) et invalide le cache */
export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation<TaskContract | OfflineQueued, Error, CreateTaskInput>({
    mutationFn: async (data) => {
      const queued = enqueueIfOffline('task.create', data as unknown as Record<string, unknown>);
      if (queued) return queued;
      return taskRepository.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['projectTasks'] });
    },
  });
}

/** Met a jour une tache (ou la met en file si hors-ligne) et invalide le cache */
export function useUpdateTask() {
  const queryClient = useQueryClient();
  return useMutation<
    TaskContract | OfflineQueued,
    Error,
    { id: string; updates: Partial<TaskContract> }
  >({
    mutationFn: async ({ id, updates }) => {
      const queued = enqueueIfOffline('task.update', { id, updates });
      if (queued) return queued;
      return taskRepository.update(id, updates);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['tasks', variables.id] });
    },
  });
}

/** Supprime une tache (ou la met en file si hors-ligne) et invalide le cache */
export function useDeleteTask() {
  const queryClient = useQueryClient();
  return useMutation<void | OfflineQueued, Error, string>({
    mutationFn: async (id) => {
      const queued = enqueueIfOffline('task.delete', { id });
      if (queued) return queued;
      return taskRepository.delete(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['projectTasks'] });
    },
  });
}
