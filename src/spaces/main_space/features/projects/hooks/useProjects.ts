import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ProjectContract,
  CreateProjectInput,
  ProjectFilters,
  PaginatedResponse,
  TaskContract,
  MemberContract,
} from '@core/contracts';
import { projectRepository } from '@core/mock/project.repository.mock';
import {
  enqueueIfOffline,
  OfflineQueued,
} from '@core/services/offline-queue';

/** Recupere la liste des projets avec filtres optionnels */
export function useProjects(filters?: ProjectFilters) {
  return useQuery<PaginatedResponse<ProjectContract>>({
    queryKey: ['projects', filters],
    queryFn: () => projectRepository.getAll(filters),
    staleTime: 5 * 60 * 1000,
  });
}

/** Recupere un projet par son identifiant */
export function useProjectById(projectId: string) {
  return useQuery<ProjectContract>({
    queryKey: ['projects', projectId],
    queryFn: () => projectRepository.getById(projectId),
    enabled: !!projectId,
  });
}

/** Recupere les taches liees a un projet */
export function useProjectTasks(projectId: string) {
  return useQuery<PaginatedResponse<TaskContract>>({
    queryKey: ['projectTasks', projectId],
    queryFn: () => projectRepository.getTasksByProject(projectId),
    enabled: !!projectId,
  });
}

/** Cree un nouveau projet (ou met en file si hors-ligne) et invalide le cache */
export function useCreateProject() {
  const queryClient = useQueryClient();
  return useMutation<ProjectContract | OfflineQueued, Error, CreateProjectInput>({
    mutationFn: async (data) => {
      const queued = enqueueIfOffline('project.create', data as unknown as Record<string, unknown>);
      if (queued) return queued;
      return projectRepository.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

/** Met a jour un projet (ou met en file si hors-ligne) et invalide le cache */
export function useUpdateProject() {
  const queryClient = useQueryClient();
  return useMutation<
    ProjectContract | OfflineQueued,
    Error,
    { id: string; updates: Partial<ProjectContract> }
  >({
    mutationFn: async ({ id, updates }) => {
      const queued = enqueueIfOffline('project.update', { id, updates });
      if (queued) return queued;
      return projectRepository.update(id, updates);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['projects', variables.id] });
    },
  });
}

/** Supprime un projet (ou met en file si hors-ligne) et invalide le cache */
export function useDeleteProject() {
  const queryClient = useQueryClient();
  return useMutation<void | OfflineQueued, Error, string>({
    mutationFn: async (id) => {
      const queued = enqueueIfOffline('project.delete', { id });
      if (queued) return queued;
      return projectRepository.delete(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

/** Recupere la liste des membres d'un projet */
export function useProjectMembers(projectId: string) {
  return useQuery<MemberContract[]>({
    queryKey: ['projectMembers', projectId],
    queryFn: () => projectRepository.getMembersByProject(projectId),
    enabled: !!projectId,
  });
}

/** Ajoute un membre a un projet (ou met en file si hors-ligne) et invalide les caches */
export function useAddProjectMember() {
  const queryClient = useQueryClient();
  return useMutation<
    ProjectContract | OfflineQueued,
    Error,
    { projectId: string; memberId: string }
  >({
    mutationFn: async ({ projectId, memberId }) => {
      const queued = enqueueIfOffline('project.addMember', { projectId, memberId });
      if (queued) return queued;
      return projectRepository.addMember(projectId, memberId);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['projects', variables.projectId] });
      queryClient.invalidateQueries({ queryKey: ['projectMembers', variables.projectId] });
    },
  });
}

/** Retire un membre d'un projet (ou met en file si hors-ligne) et invalide les caches */
export function useRemoveProjectMember() {
  const queryClient = useQueryClient();
  return useMutation<
    ProjectContract | OfflineQueued,
    Error,
    { projectId: string; memberId: string }
  >({
    mutationFn: async ({ projectId, memberId }) => {
      const queued = enqueueIfOffline('project.removeMember', { projectId, memberId });
      if (queued) return queued;
      return projectRepository.removeMember(projectId, memberId);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['projects', variables.projectId] });
      queryClient.invalidateQueries({ queryKey: ['projectMembers', variables.projectId] });
    },
  });
}
