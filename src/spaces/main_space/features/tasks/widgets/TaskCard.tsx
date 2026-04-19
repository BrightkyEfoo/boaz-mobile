import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing, BorderRadius, Shadow } from '@core/theme';
import { TaskContract } from '@core/contracts';
import { TaskPriorityIndicator } from './TaskPriorityIndicator';
import { TaskStatusChip } from './TaskStatusChip';

interface TaskCardProps {
  readonly task: TaskContract;
  readonly onPress: () => void;
}

/**
 * Carte representant une tache dans la liste.
 * Affiche le titre, la priorite, le statut, l'assignee et la date d'echeance.
 */
export function TaskCard({ task, onPress }: TaskCardProps): React.ReactElement {
  /** Formate la date d'echeance en format lisible */
  const formattedDueDate = task.dueDate
    ? new Date(task.dueDate).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : null;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* Titre de la tache */}
      <Text style={styles.title} numberOfLines={2}>
        {task.title}
      </Text>

      {/* Ligne avec priorite et statut */}
      <View style={styles.statusRow}>
        <TaskPriorityIndicator priority={task.priority} />
        <TaskStatusChip status={task.status} />
      </View>

      {/* Informations complementaires : assignee et date d'echeance */}
      <View style={styles.metadataRow}>
        {task.assigneeName && (
          <Text style={styles.assigneeName}>{task.assigneeName}</Text>
        )}
        {formattedDueDate && (
          <Text style={styles.dueDate}>{formattedDueDate}</Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadow.card,
  },
  title: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  metadataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  assigneeName: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
  dueDate: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
});
