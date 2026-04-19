import { ProjectRepository } from '@core/repositories/project.repository';
import {
  ProjectContract,
  CreateProjectInput,
  ProjectFilters,
  PaginatedResponse,
  TaskContract,
  MemberContract,
} from '@core/contracts';
import { cacheService } from '@core/services/cache.service';
import { networkService } from '@core/services/network.service';
import { MOCK_PROJECTS, MOCK_TASKS, MOCK_MEMBERS } from './mock-data';

const CACHE_KEY_PROJECTS = 'cache_projects';
const DELAY_MS = 600;

/**
 * Implementation mock du depot de projets.
 * Simule les delais reseau et gere le cache hors-ligne.
 */
export class MockProjectRepository implements ProjectRepository {
  async getAll(
    filters?: ProjectFilters,
  ): Promise<PaginatedResponse<ProjectContract>> {
    if (!networkService.isConnected()) {
      const cached = cacheService.get<ProjectContract[]>(CACHE_KEY_PROJECTS);
      if (cached) {
        const filteredItems = this.applyFilters(cached.data, filters);
        return {
          items: filteredItems,
          total: filteredItems.length,
          page: 1,
          pageSize: 20,
        };
      }
      throw new Error('Aucune donnee disponible hors-ligne');
    }

    await new Promise((resolve) => setTimeout(resolve, DELAY_MS));

    cacheService.set(CACHE_KEY_PROJECTS, MOCK_PROJECTS);

    const filteredItems = this.applyFilters(MOCK_PROJECTS, filters);
    return {
      items: filteredItems,
      total: filteredItems.length,
      page: 1,
      pageSize: 20,
    };
  }

  async getById(id: string): Promise<ProjectContract> {
    if (!networkService.isConnected()) {
      const cached = cacheService.get<ProjectContract[]>(CACHE_KEY_PROJECTS);
      const found = cached?.data.find((project) => project.id === id);
      if (found) return found;
      throw new Error('Projet non disponible hors-ligne');
    }

    await new Promise((resolve) => setTimeout(resolve, 400));
    const found = MOCK_PROJECTS.find((project) => project.id === id);
    if (!found) throw new Error('Projet introuvable');
    return found;
  }

  async create(input: CreateProjectInput): Promise<ProjectContract> {
    await new Promise((resolve) => setTimeout(resolve, DELAY_MS));
    const newProject: ProjectContract = {
      ...input,
      id: `prj_${Date.now()}`,
      progress: 0,
      memberIds: [input.ownerId],
      memberCount: 1,
      taskCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    return newProject;
  }

  async update(
    id: string,
    updates: Partial<ProjectContract>,
  ): Promise<ProjectContract> {
    await new Promise((resolve) => setTimeout(resolve, DELAY_MS));
    const index = MOCK_PROJECTS.findIndex((project) => project.id === id);
    if (index === -1) throw new Error('Projet introuvable');
    const updated = { ...MOCK_PROJECTS[index], ...updates, updatedAt: new Date().toISOString() };
    (MOCK_PROJECTS as ProjectContract[])[index] = updated;
    cacheService.set(CACHE_KEY_PROJECTS, MOCK_PROJECTS);
    return updated;
  }

  async delete(id: string): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 400));
    const index = MOCK_PROJECTS.findIndex((project) => project.id === id);
    if (index === -1) throw new Error('Projet introuvable');
    (MOCK_PROJECTS as ProjectContract[]).splice(index, 1);
    cacheService.set(CACHE_KEY_PROJECTS, MOCK_PROJECTS);
  }

  async getTasksByProject(
    projectId: string,
  ): Promise<PaginatedResponse<TaskContract>> {
    await new Promise((resolve) => setTimeout(resolve, 400));
    const tasks = MOCK_TASKS.filter((task) => task.projectId === projectId);
    return {
      items: tasks,
      total: tasks.length,
      page: 1,
      pageSize: 20,
    };
  }

  async getMembersByProject(projectId: string): Promise<MemberContract[]> {
    await new Promise((resolve) => setTimeout(resolve, 400));
    const project = MOCK_PROJECTS.find((item) => item.id === projectId);
    if (!project) throw new Error('Projet introuvable');
    /* On conserve l'ordre defini dans memberIds pour la stabilite d'affichage */
    return project.memberIds
      .map((id) => MOCK_MEMBERS.find((member) => member.id === id))
      .filter((member): member is MemberContract => Boolean(member));
  }

  async addMember(
    projectId: string,
    memberId: string,
  ): Promise<ProjectContract> {
    await new Promise((resolve) => setTimeout(resolve, DELAY_MS));
    const index = MOCK_PROJECTS.findIndex((project) => project.id === projectId);
    if (index === -1) throw new Error('Projet introuvable');
    const memberExists = MOCK_MEMBERS.some((member) => member.id === memberId);
    if (!memberExists) throw new Error('Membre introuvable');

    const current = MOCK_PROJECTS[index]!;
    if (current.memberIds.includes(memberId)) {
      throw new Error('Ce membre fait deja partie du projet');
    }

    const nextMemberIds = [...current.memberIds, memberId];
    const updated: ProjectContract = {
      ...current,
      memberIds: nextMemberIds,
      memberCount: nextMemberIds.length,
      updatedAt: new Date().toISOString(),
    };
    (MOCK_PROJECTS as ProjectContract[])[index] = updated;
    cacheService.set(CACHE_KEY_PROJECTS, MOCK_PROJECTS);
    return updated;
  }

  async removeMember(
    projectId: string,
    memberId: string,
  ): Promise<ProjectContract> {
    await new Promise((resolve) => setTimeout(resolve, DELAY_MS));
    const index = MOCK_PROJECTS.findIndex((project) => project.id === projectId);
    if (index === -1) throw new Error('Projet introuvable');

    const current = MOCK_PROJECTS[index]!;
    if (current.ownerId === memberId) {
      throw new Error('Impossible de retirer le proprietaire du projet');
    }
    if (!current.memberIds.includes(memberId)) {
      throw new Error('Ce membre ne fait pas partie du projet');
    }

    const nextMemberIds = current.memberIds.filter((id) => id !== memberId);
    const updated: ProjectContract = {
      ...current,
      memberIds: nextMemberIds,
      memberCount: nextMemberIds.length,
      updatedAt: new Date().toISOString(),
    };
    (MOCK_PROJECTS as ProjectContract[])[index] = updated;
    cacheService.set(CACHE_KEY_PROJECTS, MOCK_PROJECTS);
    return updated;
  }

  private applyFilters(
    projects: ProjectContract[],
    filters?: ProjectFilters,
  ): ProjectContract[] {
    if (!filters) return projects;

    let result = [...projects];

    if (filters.status) {
      result = result.filter((project) => project.status === filters.status);
    }

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter(
        (project) =>
          project.title.toLowerCase().includes(searchLower) ||
          project.description.toLowerCase().includes(searchLower),
      );
    }

    return result;
  }
}

export const projectRepository = new MockProjectRepository();
