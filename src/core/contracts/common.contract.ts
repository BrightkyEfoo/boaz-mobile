/** Etats generiques du chargement de donnees */
export type DataStatus = 'idle' | 'loading' | 'success' | 'error' | 'offline';

/** Structure generique d'un etat de store */
export interface StoreState<T> {
  readonly data: T | null;
  readonly status: DataStatus;
  readonly error: string | null;
  readonly isSyncing: boolean;
  readonly lastSyncedAt: string | null;
}

/** Nature d'une action en attente hors-ligne (domaine + operation) */
export type PendingActionKind =
  | 'project.create'
  | 'project.update'
  | 'project.delete'
  | 'project.addMember'
  | 'project.removeMember'
  | 'task.create'
  | 'task.update'
  | 'task.delete';

/** Action en attente hors-ligne */
export interface PendingAction {
  readonly id: string;
  readonly kind: PendingActionKind;
  readonly payload: Record<string, unknown>;
  readonly createdAt: string;
}

/** Reponse paginee */
export interface PaginatedResponse<T> {
  readonly items: ReadonlyArray<T>;
  readonly total: number;
  readonly page: number;
  readonly pageSize: number;
}
