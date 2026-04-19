import React, { useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import { PlusIcon } from 'react-native-heroicons/outline';
import { useProjectById, useProjectTasks, useDeleteProject } from '../hooks/useProjects';
import { TaskContract, ProjectStatus } from '@core/contracts';
import { TASK_STATUS_LABELS } from '@core/contracts/labels';
import { AppHeader } from '@core/components/AppHeader';
import { StatusBadge } from '@core/components/StatusBadge';
import { StateRenderer } from '@core/components/StateRenderer';
import { PermissionGate } from '@core/components/PermissionGate';
import { SecondaryButton } from '@core/components/SecondaryButton';
import { EmptyState } from '@core/components/EmptyState';
import { Colors, Typography, Spacing, BorderRadius, Shadow } from '@core/theme';
import { ProjectMembersSection } from '../widgets/ProjectMembersSection';
import { isOfflineQueued } from '@core/services/offline-queue';

type ProjectsStackParamList = {
  ProjectDetail: { projectId: string };
};

type ProjectDetailRouteProp = RouteProp<ProjectsStackParamList, 'ProjectDetail'>;

const STATUS_BADGE_MAP: Record<
  ProjectStatus,
  { label: string; variant: 'success' | 'warning' | 'info' | 'neutral' }
> = {
  actif: { label: 'Actif', variant: 'success' },
  en_pause: { label: 'En pause', variant: 'warning' },
  termine: { label: 'Termine', variant: 'info' },
  archive: { label: 'Archive', variant: 'neutral' },
};

export function ProjectDetailPage(): React.ReactElement {
  const route = useRoute<ProjectDetailRouteProp>();
  const navigation = useNavigation<any>();
  const { projectId } = route.params;

  const {
    data: project,
    isLoading: isProjectLoading,
    isError: isProjectError,
    error: projectError,
    refetch: refetchProject,
  } = useProjectById(projectId);

  const {
    data: tasksResponse,
    isLoading: isTasksLoading,
    isError: isTasksError,
  } = useProjectTasks(projectId);

  const deleteProjectMutation = useDeleteProject();
  const projectTasks = tasksResponse?.items ?? [];

  const globalDataStatus = isProjectLoading
    ? 'loading'
    : isProjectError
      ? 'error'
      : 'success';

  const progressPercentage = project
    ? `${Math.round(project.progress)}%`
    : '0%';

  const badgeConfig = project
    ? STATUS_BADGE_MAP[project.status]
    : undefined;

  /** Navigation vers le detail d'une tache via l'onglet Taches (navigateur imbrique) */
  const handleTaskPress = useCallback(
    (taskId: string) => {
      navigation.navigate('Taches', {
        screen: 'TaskDetail',
        params: { taskId },
        initial: false,
      });
    },
    [navigation],
  );

  /** Ouverture de la creation d'une tache avec le projet pre-selectionne */
  const handleCreateTask = useCallback(() => {
    navigation.navigate('Taches', {
      screen: 'CreateTask',
      params: { projectId },
      initial: false,
    });
  }, [navigation, projectId]);

  const renderTaskItem = useCallback(
    ({ item }: { item: TaskContract }) => (
      <TouchableOpacity
        style={styles.taskItem}
        onPress={() => handleTaskPress(item.id)}
        activeOpacity={0.7}
      >
        <View style={styles.taskIndicator} />
        <View style={styles.taskContent}>
          <Text style={styles.taskTitle} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.taskStatus}>
            {TASK_STATUS_LABELS[item.status]}
          </Text>
        </View>
      </TouchableOpacity>
    ),
    [handleTaskPress],
  );

  const extractTaskKey = useCallback(
    (item: TaskContract) => item.id,
    [],
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AppHeader title={project?.title ?? 'Chargement...'} />

      <StateRenderer
        status={globalDataStatus}
        error={projectError instanceof Error ? projectError.message : null}
        onRetry={refetchProject}
      >
        <FlatList
          data={projectTasks}
          renderItem={renderTaskItem}
          keyExtractor={extractTaskKey}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View>
              {badgeConfig && (
                <View style={styles.statusRow}>
                  <StatusBadge
                    label={badgeConfig.label}
                    variant={badgeConfig.variant}
                  />
                  <Text style={styles.progressText}>
                    {progressPercentage}
                  </Text>
                </View>
              )}

              <View style={styles.progressBarBackground}>
                <View
                  style={[
                    styles.progressBarFill,
                    { width: progressPercentage as `${number}%` },
                  ]}
                />
              </View>

              {project?.description ? (
                <Text style={styles.description}>
                  {project.description}
                </Text>
              ) : null}

              {/* Actions admin */}
              <View style={styles.actionsRow}>
                <PermissionGate permission="project:update">
                  <SecondaryButton
                    title="Modifier"
                    onPress={() => navigation.navigate('EditProject', { projectId })}
                    style={styles.editButton}
                  />
                </PermissionGate>

                <PermissionGate permission="project:delete">
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => {
                      deleteProjectMutation.mutate(projectId, {
                        onSuccess: (result) => {
                          if (!isOfflineQueued(result)) {
                            Toast.show({ type: 'success', text1: 'Projet supprime' });
                          }
                          navigation.goBack();
                        },
                      });
                    }}
                    activeOpacity={0.8}
                    disabled={deleteProjectMutation.isPending}
                  >
                    <Text style={styles.deleteButtonText}>
                      {deleteProjectMutation.isPending ? 'Suppression...' : 'Supprimer'}
                    </Text>
                  </TouchableOpacity>
                </PermissionGate>
              </View>

              {/* Membres du projet (liste + gestion ajout/retrait), conditionne par member:read */}
              <PermissionGate permission="member:read">
                <ProjectMembersSection
                  projectId={projectId}
                  ownerId={project?.ownerId ?? ''}
                />
              </PermissionGate>

              <Text style={styles.sectionTitle}>Taches du projet</Text>

              {isTasksLoading && (
                <Text style={styles.loadingTasksText}>
                  Chargement des taches...
                </Text>
              )}

              {isTasksError && (
                <Text style={styles.errorTasksText}>
                  Impossible de charger les taches.
                </Text>
              )}
            </View>
          }
          ListEmptyComponent={
            !isTasksLoading && !isTasksError ? (
              <EmptyState
                title="Aucune tache"
                message="Ce projet ne contient pas encore de taches."
              />
            ) : null
          }
        />
      </StateRenderer>

      {/* Bouton flottant de creation de tache, conditionnel a la permission */}
      <PermissionGate permission="task:create">
        <TouchableOpacity
          style={styles.floatingActionButton}
          onPress={handleCreateTask}
          activeOpacity={0.8}
        >
          <PlusIcon size={28} color={Colors.textOnPrimary} />
        </TouchableOpacity>
      </PermissionGate>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  contentContainer: {
    padding: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  progressText: {
    ...Typography.bodyMedium,
    color: Colors.primary,
  },
  progressBarBackground: {
    height: 8,
    backgroundColor: Colors.surfaceVariant,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
  },
  description: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  editButton: {
    flex: 1,
  },
  deleteButton: {
    backgroundColor: Colors.secondary,
    borderRadius: BorderRadius.pill,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButtonText: {
    ...Typography.buttonSmall,
    color: Colors.textOnPrimary,
  },
  sectionTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  loadingTasksText: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.md,
  },
  errorTasksText: {
    ...Typography.bodySmall,
    color: Colors.error,
    textAlign: 'center',
    marginTop: Spacing.md,
  },
  taskItem: {
    ...Shadow.card,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  taskIndicator: {
    width: 8,
    height: 8,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary,
    marginRight: Spacing.sm,
  },
  taskContent: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  taskTitle: {
    ...Typography.bodyMedium,
    color: Colors.textPrimary,
    flex: 1,
    marginRight: Spacing.sm,
  },
  taskStatus: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  floatingActionButton: {
    position: 'absolute',
    bottom: Spacing.lg,
    right: Spacing.lg,
    width: 56,
    height: 56,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadow.button,
  },
});
