import {
  TaskContract,
  CreateTaskInput,
  TaskFilters,
  PaginatedResponse,
} from '@core/contracts';

/** Interface abstraite du depot de taches */
export interface TaskRepository {
  getAll(filters?: TaskFilters): Promise<PaginatedResponse<TaskContract>>;
  getById(id: string): Promise<TaskContract>;
  create(task: CreateTaskInput): Promise<TaskContract>;
  update(id: string, task: Partial<TaskContract>): Promise<TaskContract>;
  delete(id: string): Promise<void>;
}
