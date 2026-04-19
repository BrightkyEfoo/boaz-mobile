import { TaskRepository } from '@core/repositories/task.repository';
import {
  TaskContract,
  CreateTaskInput,
  TaskFilters,
  PaginatedResponse,
} from '@core/contracts';
import { cacheService } from '@core/services/cache.service';
import { networkService } from '@core/services/network.service';
import { MOCK_TASKS } from './mock-data';

const CACHE_KEY_TASKS = 'cache_tasks';
const DELAY_MS = 600;

/**
 * Implementation mock du depot de taches.
 * Simule les delais reseau et gere le cache hors-ligne.
 */
export class MockTaskRepository implements TaskRepository {
  async getAll(
    filters?: TaskFilters,
  ): Promise<PaginatedResponse<TaskContract>> {
    if (!networkService.isConnected()) {
      const cached = cacheService.get<TaskContract[]>(CACHE_KEY_TASKS);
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

    cacheService.set(CACHE_KEY_TASKS, MOCK_TASKS);

    const filteredItems = this.applyFilters(MOCK_TASKS, filters);
    return {
      items: filteredItems,
      total: filteredItems.length,
      page: 1,
      pageSize: 20,
    };
  }

  async getById(id: string): Promise<TaskContract> {
    if (!networkService.isConnected()) {
      const cached = cacheService.get<TaskContract[]>(CACHE_KEY_TASKS);
      const found = cached?.data.find((task) => task.id === id);
      if (found) return found;
      throw new Error('Tache non disponible hors-ligne');
    }

    await new Promise((resolve) => setTimeout(resolve, 400));
    const found = MOCK_TASKS.find((task) => task.id === id);
    if (!found) throw new Error('Tache introuvable');
    return found;
  }

  async create(input: CreateTaskInput): Promise<TaskContract> {
    await new Promise((resolve) => setTimeout(resolve, DELAY_MS));
    const newTask: TaskContract = {
      ...input,
      id: `tsk_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    return newTask;
  }

  async update(
    id: string,
    updates: Partial<TaskContract>,
  ): Promise<TaskContract> {
    await new Promise((resolve) => setTimeout(resolve, DELAY_MS));
    const index = MOCK_TASKS.findIndex((task) => task.id === id);
    if (index === -1) throw new Error('Tache introuvable');
    const updated = { ...MOCK_TASKS[index], ...updates, updatedAt: new Date().toISOString() };
    (MOCK_TASKS as TaskContract[])[index] = updated;
    cacheService.set(CACHE_KEY_TASKS, MOCK_TASKS);
    return updated;
  }

  async delete(id: string): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 400));
    const index = MOCK_TASKS.findIndex((task) => task.id === id);
    if (index === -1) throw new Error('Tache introuvable');
    (MOCK_TASKS as TaskContract[]).splice(index, 1);
    cacheService.set(CACHE_KEY_TASKS, MOCK_TASKS);
  }

  private applyFilters(
    tasks: TaskContract[],
    filters?: TaskFilters,
  ): TaskContract[] {
    if (!filters) return tasks;

    let result = [...tasks];

    if (filters.status) {
      result = result.filter((task) => task.status === filters.status);
    }

    if (filters.priority) {
      result = result.filter((task) => task.priority === filters.priority);
    }

    if (filters.projectId) {
      result = result.filter((task) => task.projectId === filters.projectId);
    }

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter(
        (task) =>
          task.title.toLowerCase().includes(searchLower) ||
          task.description.toLowerCase().includes(searchLower),
      );
    }

    return result;
  }
}

export const taskRepository = new MockTaskRepository();
