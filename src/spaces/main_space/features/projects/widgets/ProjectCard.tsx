import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ProjectContract, ProjectStatus } from '@core/contracts';
import { StatusBadge } from '@core/components/StatusBadge';
import { Colors, Typography, Spacing, Shadow, BorderRadius } from '@core/theme';

interface ProjectCardProps {
  /** Donnees du projet a afficher */
  readonly project: ProjectContract;
  /** Callback de navigation au tap */
  readonly onPress: () => void;
}

/** Correspondance entre statut de projet et variante du badge */
const STATUS_BADGE_MAP: Record<
  ProjectStatus,
  { label: string; variant: 'success' | 'warning' | 'info' | 'neutral' }
> = {
  actif: { label: 'Actif', variant: 'success' },
  en_pause: { label: 'En pause', variant: 'warning' },
  termine: { label: 'Termine', variant: 'info' },
  archive: { label: 'Archive', variant: 'neutral' },
};

/**
 * Carte affichant le resume d'un projet.
 * Affiche le titre, la description, le statut, la progression
 * ainsi que le nombre de membres et de taches.
 */
export function ProjectCard({
  project,
  onPress,
}: ProjectCardProps): React.ReactElement {
  const badgeConfig = STATUS_BADGE_MAP[project.status];

  /** Largeur de la barre de progression en pourcentage */
  const progressPercentage = `${Math.round(project.progress * 100)}%`;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* En-tete : titre et badge de statut */}
      <View style={styles.headerRow}>
        <Text style={styles.title} numberOfLines={1}>
          {project.title}
        </Text>
        <StatusBadge label={badgeConfig.label} variant={badgeConfig.variant} />
      </View>

      {/* Description tronquee a une ligne */}
      <Text style={styles.description} numberOfLines={1}>
        {project.description}
      </Text>

      {/* Barre de progression */}
      <View style={styles.progressBarBackground}>
        <View
          style={[
            styles.progressBarFill,
            { width: progressPercentage },
          ]}
        />
      </View>

      {/* Ligne inferieure : compteurs membres et taches */}
      <View style={styles.bottomRow}>
        <Text style={styles.counterText}>
          {project.memberCount} membres
        </Text>
        <Text style={styles.counterText}>
          {project.taskCount} taches
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    ...Shadow.card,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  title: {
    ...Typography.h3,
    color: Colors.textPrimary,
    flex: 1,
    marginRight: Spacing.sm,
  },
  description: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  progressBarBackground: {
    height: 6,
    backgroundColor: Colors.surfaceVariant,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
    marginBottom: Spacing.sm,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  counterText: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
});
