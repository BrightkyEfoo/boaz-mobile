import React, { useCallback, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import { Colors, Typography, Spacing, BorderRadius, Shadow } from '@core/theme';
import { TaskStatus } from '@core/contracts';
import { useTaskById, useUpdateTask, useDeleteTask } from '../hooks/useTasks';
import { TASK_STATUS_OPTIONS } from '@core/contracts/labels';
import { isOfflineQueued } from '@core/services/offline-queue';
import { StateRenderer } from '@core/components/StateRenderer';
import { AppHeader } from '@core/components/AppHeader';
import { PermissionGate } from '@core/components/PermissionGate';
import { PrimaryButton } from '@core/components/PrimaryButton';
import { TaskStatusChip } from '../widgets/TaskStatusChip';
import { TaskPriorityIndicator } from '../widgets/TaskPriorityIndicator';

type TaskDetailRouteParams = {
  TaskDetail: { taskId: string };
};

export function TaskDetailPage(): React.ReactElement {
  const route = useRoute<RouteProp<TaskDetailRouteParams, 'TaskDetail'>>();
  const navigation = useNavigation();
  const { taskId } = route.params;

  const {
    data: task,
    isLoading,
    isError,
    error,
    refetch,
  } = useTaskById(taskId);

  const updateTaskMutation = useUpdateTask();
  const deleteTaskMutation = useDeleteTask();

  const dataStatus = isLoading ? 'loading' : isError ? 'error' : 'success';

  const formattedDueDate = task?.dueDate
    ? new Date(task.dueDate).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : null;

  /** Changement de statut avec mutation reelle et invalidation du cache */
  const handleStatusChange = useCallback(
    (newStatus: TaskStatus, statusLabel: string) => {
      updateTaskMutation.mutate(
        { id: taskId, updates: { status: newStatus } },
        {
          onSuccess: (result) => {
            if (!isOfflineQueued(result)) {
              Toast.show({
                type: 'success',
                text1: 'Statut mis a jour',
                text2: `Nouveau statut : ${statusLabel}`,
              });
              refetch();
            }
          },
        },
      );
    },
    [taskId, updateTaskMutation, refetch],
  );

  /** Suppression de la tache */
  const handleDeleteTask = useCallback(() => {
    deleteTaskMutation.mutate(taskId, {
      onSuccess: (result) => {
        if (!isOfflineQueued(result)) {
          Toast.show({ type: 'success', text1: 'Tache supprimee' });
        }
        navigation.goBack();
      },
    });
  }, [taskId, deleteTaskMutation, navigation]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AppHeader title="Detail de la tache" />

      <StateRenderer
        status={dataStatus}
        error={isError ? (error as Error).message : null}
        onRetry={refetch}
      >
        {task && (
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.taskTitle}>{task.title}</Text>

            <View style={styles.statusPriorityRow}>
              <TaskStatusChip status={task.status} />
              <TaskPriorityIndicator priority={task.priority} />
            </View>

            {/* Changement de statut (admin) */}
            <PermissionGate permission="task:update">
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Changer le statut</Text>
                <View style={styles.statusOptionsRow}>
                  {TASK_STATUS_OPTIONS.map((option) => (
                    <TouchableOpacity
                      key={option.value}
                      style={[
                        styles.statusOption,
                        task.status === option.value && styles.statusOptionActive,
                      ]}
                      onPress={() => handleStatusChange(option.value, option.label)}
                      disabled={task.status === option.value || updateTaskMutation.isPending}
                    >
                      <Text
                        style={[
                          styles.statusOptionText,
                          task.status === option.value && styles.statusOptionTextActive,
                        ]}
                      >
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </PermissionGate>

            {task.description ? (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Description</Text>
                <Text style={styles.descriptionText}>{task.description}</Text>
              </View>
            ) : null}

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Assignee</Text>
              <Text style={styles.sectionValue}>
                {task.assigneeName ?? 'Non assignee'}
              </Text>
            </View>

            {formattedDueDate && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Date d'echeance</Text>
                <Text style={styles.sectionValue}>{formattedDueDate}</Text>
              </View>
            )}

            <View style={styles.actionsContainer}>
              <PermissionGate permission="task:delete">
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={handleDeleteTask}
                  activeOpacity={0.8}
                  disabled={deleteTaskMutation.isPending}
                >
                  <Text style={styles.deleteButtonText}>
                    {deleteTaskMutation.isPending ? 'Suppression...' : 'Supprimer'}
                  </Text>
                </TouchableOpacity>
              </PermissionGate>
            </View>
          </ScrollView>
        )}
      </StateRenderer>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  taskTitle: {
    ...Typography.h2,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  statusPriorityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  section: {
    marginBottom: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
  },
  sectionTitle: {
    ...Typography.label,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  descriptionText: {
    ...Typography.body,
    color: Colors.textPrimary,
  },
  sectionValue: {
    ...Typography.body,
    color: Colors.textPrimary,
  },
  statusOptionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  statusOption: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  statusOptionActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  statusOptionText: {
    ...Typography.caption,
    fontFamily: 'Poppins_500Medium',
    color: Colors.textSecondary,
  },
  statusOptionTextActive: {
    color: Colors.textOnPrimary,
  },
  actionsContainer: {
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },
  deleteButton: {
    backgroundColor: Colors.secondary,
    borderRadius: BorderRadius.pill,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  deleteButtonText: {
    ...Typography.button,
    color: Colors.textOnPrimary,
  },
});
