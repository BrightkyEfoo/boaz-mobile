import { ProjectStatus, TaskStatus, TaskPriority } from './index';

/** Labels lisibles pour les statuts de projet */
export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  actif: 'Actif',
  en_pause: 'En pause',
  termine: 'Termine',
  archive: 'Archive',
};

/** Labels lisibles pour les statuts de tache */
export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  a_faire: 'A faire',
  en_cours: 'En cours',
  en_revue: 'En revue',
  terminee: 'Terminee',
};

/** Labels lisibles pour les priorites de tache */
export const TASK_PRIORITY_LABELS: Record<TaskPriority, string> = {
  haute: 'Haute',
  moyenne: 'Moyenne',
  basse: 'Basse',
};

/** Toutes les valeurs possibles pour un statut de projet (pour les selecteurs) */
export const PROJECT_STATUS_OPTIONS: ReadonlyArray<{ value: ProjectStatus; label: string }> = [
  { value: 'actif', label: 'Actif' },
  { value: 'en_pause', label: 'En pause' },
  { value: 'termine', label: 'Termine' },
  { value: 'archive', label: 'Archive' },
];

/** Toutes les valeurs possibles pour un statut de tache (pour les selecteurs) */
export const TASK_STATUS_OPTIONS: ReadonlyArray<{ value: TaskStatus; label: string }> = [
  { value: 'a_faire', label: 'A faire' },
  { value: 'en_cours', label: 'En cours' },
  { value: 'en_revue', label: 'En revue' },
  { value: 'terminee', label: 'Terminee' },
];

/** Toutes les valeurs possibles pour une priorite de tache (pour les selecteurs) */
export const TASK_PRIORITY_OPTIONS: ReadonlyArray<{ value: TaskPriority; label: string }> = [
  { value: 'haute', label: 'Haute' },
  { value: 'moyenne', label: 'Moyenne' },
  { value: 'basse', label: 'Basse' },
];
