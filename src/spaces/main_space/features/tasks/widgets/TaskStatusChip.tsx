import React from 'react';
import { TaskStatus } from '@core/contracts';
import { StatusBadge } from '@core/components/StatusBadge';

interface TaskStatusChipProps {
  readonly status: TaskStatus;
}

/** Type de variante du badge selon le statut */
type BadgeVariant = 'success' | 'error' | 'warning' | 'info' | 'neutral';

/** Correspondance entre le statut de la tache et la variante visuelle du badge */
const STATUS_VARIANT_MAP: Record<TaskStatus, BadgeVariant> = {
  a_faire: 'neutral',
  en_cours: 'info',
  en_revue: 'warning',
  terminee: 'success',
};

/** Correspondance entre le statut de la tache et son libelle lisible */
const STATUS_LABEL_MAP: Record<TaskStatus, string> = {
  a_faire: 'A faire',
  en_cours: 'En cours',
  en_revue: 'En revue',
  terminee: 'Terminee',
};

/**
 * Pastille affichant le statut d'une tache avec la couleur appropriee.
 * Delegue le rendu au composant generique StatusBadge.
 */
export function TaskStatusChip({
  status,
}: TaskStatusChipProps): React.ReactElement {
  const badgeVariant = STATUS_VARIANT_MAP[status];
  const statusLabel = STATUS_LABEL_MAP[status];

  return <StatusBadge label={statusLabel} variant={badgeVariant} />;
}
