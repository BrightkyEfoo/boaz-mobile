import {
  ProjectContract,
  CreateProjectInput,
  ProjectFilters,
  PaginatedResponse,
  TaskContract,
  MemberContract,
} from '@core/contracts';

/** Interface abstraite du depot de projets */
export interface ProjectRepository {
  getAll(filters?: ProjectFilters): Promise<PaginatedResponse<ProjectContract>>;
  getById(id: string): Promise<ProjectContract>;
  create(project: CreateProjectInput): Promise<ProjectContract>;
  update(id: string, project: Partial<ProjectContract>): Promise<ProjectContract>;
  delete(id: string): Promise<void>;
  getTasksByProject(projectId: string): Promise<PaginatedResponse<TaskContract>>;
  getMembersByProject(projectId: string): Promise<MemberContract[]>;
  addMember(projectId: string, memberId: string): Promise<ProjectContract>;
  removeMember(projectId: string, memberId: string): Promise<ProjectContract>;
}
