/** Priorite d'une tache */
export type TaskPriority = 'haute' | 'moyenne' | 'basse';

/** Statut d'une tache */
export type TaskStatus = 'a_faire' | 'en_cours' | 'en_revue' | 'terminee';

/** Modele d'une tache */
export interface TaskContract {
  readonly id: string;
  readonly projectId: string;
  readonly title: string;
  readonly description: string;
  readonly status: TaskStatus;
  readonly priority: TaskPriority;
  readonly assigneeId: string | null;
  readonly assigneeName: string | null;
  readonly dueDate: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

/** Donnees de creation d'une tache */
export type CreateTaskInput = Omit<TaskContract, 'id' | 'createdAt' | 'updatedAt'>;

/** Filtres de recherche de taches */
export interface TaskFilters {
  readonly status?: TaskStatus;
  readonly priority?: TaskPriority;
  readonly projectId?: string;
  readonly search?: string;
}
