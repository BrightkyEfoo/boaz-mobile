import React, { useCallback, useMemo } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import Toast from 'react-native-toast-message';
import { Colors, Spacing } from '@core/theme';
import { CreateTaskInput, TaskPriority, TaskStatus } from '@core/contracts';
import {
  TASK_PRIORITY_OPTIONS,
  TASK_STATUS_OPTIONS,
} from '@core/contracts/labels';
import { AppHeader } from '@core/components/AppHeader';
import { ControlledAppInput } from '@core/components/ControlledAppInput';
import { ControlledSelectField } from '@core/components/ControlledSelectField';
import { ControlledDatePickerField } from '@core/components/ControlledDatePickerField';
import { PrimaryButton } from '@core/components/PrimaryButton';
import { EmptyState } from '@core/components/EmptyState';
import { StateRenderer } from '@core/components/StateRenderer';
import { toIsoMidnightUtc } from '@core/utils/date';
import { isOfflineQueued } from '@core/services/offline-queue';
import { useCreateTask } from '../hooks/useTasks';
import { useProjects } from '../../projects/hooks/useProjects';

const createTaskSchema = z.object({
  projectId: z.string().min(1, 'Selectionnez un projet'),
  title: z
    .string()
    .trim()
    .min(3, 'Le titre doit contenir au moins 3 caracteres')
    .max(100, 'Le titre est trop long'),
  description: z
    .string()
    .trim()
    .min(5, 'La description doit contenir au moins 5 caracteres')
    .max(500, 'La description est trop longue'),
  status: z.enum(['a_faire', 'en_cours', 'en_revue', 'terminee']),
  priority: z.enum(['haute', 'moyenne', 'basse']),
  dueDate: z.date().nullable().optional(),
});

type CreateTaskFormData = z.infer<typeof createTaskSchema>;

type CreateTaskRouteParams = {
  CreateTask: { projectId?: string };
};

/**
 * Formulaire de creation d'une tache.
 * Le projet peut etre pre-selectionne via le parametre de route `projectId`
 * (cas ouverture depuis la page detail d'un projet).
 */
export function CreateTaskPage(): React.ReactElement {
  const route = useRoute<RouteProp<CreateTaskRouteParams, 'CreateTask'>>();
  const navigation = useNavigation();
  const lockedProjectId = route.params?.projectId;

  const {
    data: projectsResponse,
    isLoading: isLoadingProjects,
    isError: isProjectsError,
    error: projectsError,
    refetch: refetchProjects,
  } = useProjects();

  const createTaskMutation = useCreateTask();

  /* Options projet filtrees : on exclut les projets archives */
  const projectOptions = useMemo(() => {
    const items = projectsResponse?.items ?? [];
    return items
      .filter((project) => project.status !== 'archive')
      .map((project) => ({ value: project.id, label: project.title }));
  }, [projectsResponse]);

  const { control, handleSubmit } = useForm<CreateTaskFormData>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: {
      projectId: lockedProjectId ?? '',
      title: '',
      description: '',
      status: 'a_faire',
      priority: 'moyenne',
      dueDate: null,
    },
  });

  const onSubmit = useCallback(
    (data: CreateTaskFormData) => {
      const payload: CreateTaskInput = {
        projectId: data.projectId,
        title: data.title.trim(),
        description: data.description.trim(),
        status: data.status,
        priority: data.priority,
        assigneeId: null,
        assigneeName: null,
        dueDate: data.dueDate ? toIsoMidnightUtc(data.dueDate) : null,
      };

      createTaskMutation.mutate(payload, {
        onSuccess: (result) => {
          if (!isOfflineQueued(result)) {
            Toast.show({ type: 'success', text1: 'Tache creee' });
          }
          navigation.goBack();
        },
        onError: (mutationError) => {
          Toast.show({
            type: 'error',
            text1: 'Erreur',
            text2:
              mutationError instanceof Error
                ? mutationError.message
                : 'Creation impossible',
          });
        },
      });
    },
    [createTaskMutation, navigation],
  );

  const projectsStatus = isLoadingProjects
    ? 'loading'
    : isProjectsError
      ? 'error'
      : 'success';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AppHeader title="Nouvelle tache" />

      <StateRenderer
        status={projectsStatus}
        error={isProjectsError ? (projectsError as Error).message : null}
        onRetry={refetchProjects}
      >
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {projectOptions.length === 0 ? (
              <EmptyState
                title="Aucun projet disponible"
                message="Creez d'abord un projet avant d'ajouter une tache."
              />
            ) : (
              <View>
                <ControlledSelectField<CreateTaskFormData, string>
                  name="projectId"
                  control={control}
                  options={projectOptions}
                  label="Projet"
                  placeholder="Choisir un projet"
                  modalTitle="Projets"
                  disabled={Boolean(lockedProjectId)}
                />

                <ControlledAppInput<CreateTaskFormData>
                  name="title"
                  control={control}
                  label="Titre"
                  placeholder="Titre de la tache"
                />

                <ControlledAppInput<CreateTaskFormData>
                  name="description"
                  control={control}
                  label="Description"
                  placeholder="Decrivez la tache..."
                  multiline
                  numberOfLines={3}
                />

                <ControlledSelectField<CreateTaskFormData, TaskStatus>
                  name="status"
                  control={control}
                  options={TASK_STATUS_OPTIONS}
                  label="Statut"
                  modalTitle="Statuts"
                />

                <ControlledSelectField<CreateTaskFormData, TaskPriority>
                  name="priority"
                  control={control}
                  options={TASK_PRIORITY_OPTIONS}
                  label="Priorite"
                  modalTitle="Priorites"
                />

                <ControlledDatePickerField<CreateTaskFormData>
                  name="dueDate"
                  control={control}
                  label="Date d'echeance (optionnel)"
                  placeholder="Choisir une date"
                />

                <PrimaryButton
                  title="Creer la tache"
                  onPress={handleSubmit(onSubmit)}
                  loading={createTaskMutation.isPending}
                  disabled={createTaskMutation.isPending}
                  style={styles.submitButton}
                />
              </View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </StateRenderer>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  submitButton: {
    marginTop: Spacing.md,
  },
});
