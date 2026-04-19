/** Statut d'un projet */
export type ProjectStatus = 'actif' | 'en_pause' | 'termine' | 'archive';

/** Modele d'un projet */
export interface ProjectContract {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly status: ProjectStatus;
  readonly progress: number;
  readonly memberIds: readonly string[];
  readonly memberCount: number;
  readonly taskCount: number;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly ownerId: string;
}

/** Donnees de creation d'un projet */
export type CreateProjectInput = Omit<
  ProjectContract,
  | 'id'
  | 'createdAt'
  | 'updatedAt'
  | 'progress'
  | 'memberIds'
  | 'memberCount'
  | 'taskCount'
>;

/** Filtres de recherche de projets */
export interface ProjectFilters {
  readonly status?: ProjectStatus;
  readonly search?: string;
}
