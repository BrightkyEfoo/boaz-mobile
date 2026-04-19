import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Typography, Spacing } from '@core/theme';
import { TaskPriority } from '@core/contracts';

interface TaskPriorityIndicatorProps {
  readonly priority: TaskPriority;
}

/** Correspondance entre priorite et couleur du point indicateur */
const PRIORITY_COLOR_MAP: Record<TaskPriority, string> = {
  haute: '#EF4444',
  moyenne: '#FA8A00',
  basse: '#22C55E',
};

/** Correspondance entre priorite et libelle affiche */
const PRIORITY_LABEL_MAP: Record<TaskPriority, string> = {
  haute: 'Haute',
  moyenne: 'Moyenne',
  basse: 'Basse',
};

/**
 * Indicateur visuel de la priorite d'une tache.
 * Affiche un petit point colore suivi du libelle de la priorite.
 */
export function TaskPriorityIndicator({
  priority,
}: TaskPriorityIndicatorProps): React.ReactElement {
  const indicatorColor = PRIORITY_COLOR_MAP[priority];
  const priorityLabel = PRIORITY_LABEL_MAP[priority];

  return (
    <View style={styles.container}>
      <View style={[styles.dot, { backgroundColor: indicatorColor }]} />
      <Text style={styles.label}>{priorityLabel}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  label: {
    ...Typography.caption,
  },
});
