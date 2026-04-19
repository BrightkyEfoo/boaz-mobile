import React, { useCallback, useEffect } from 'react';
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
import { ProjectStatus } from '@core/contracts';
import { PROJECT_STATUS_OPTIONS } from '@core/contracts/labels';
import { AppHeader } from '@core/components/AppHeader';
import { ControlledAppInput } from '@core/components/ControlledAppInput';
import { ControlledSelectField } from '@core/components/ControlledSelectField';
import { PrimaryButton } from '@core/components/PrimaryButton';
import { StateRenderer } from '@core/components/StateRenderer';
import { isOfflineQueued } from '@core/services/offline-queue';
import { useProjectById, useUpdateProject } from '../hooks/useProjects';

const editProjectSchema = z.object({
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
  status: z.enum(['actif', 'en_pause', 'termine', 'archive']),
});

type EditProjectFormData = z.infer<typeof editProjectSchema>;

type EditProjectRouteParams = {
  EditProject: { projectId: string };
};

/**
 * Formulaire d'edition d'un projet.
 * Les champs calcules (progression, nombre de membres, nombre de taches)
 * ne sont pas modifiables ici.
 */
export function EditProjectPage(): React.ReactElement {
  const route = useRoute<RouteProp<EditProjectRouteParams, 'EditProject'>>();
  const navigation = useNavigation();
  const { projectId } = route.params;

  const {
    data: project,
    isLoading,
    isError,
    error,
    refetch,
  } = useProjectById(projectId);

  const updateProjectMutation = useUpdateProject();

  const { control, handleSubmit, reset } = useForm<EditProjectFormData>({
    resolver: zodResolver(editProjectSchema),
    defaultValues: { title: '', description: '', status: 'actif' },
  });

  /* Pre-remplit le formulaire des qu'on dispose du projet */
  useEffect(() => {
    if (project) {
      reset({
        title: project.title,
        description: project.description,
        status: project.status,
      });
    }
  }, [project, reset]);

  const onSubmit = useCallback(
    (data: EditProjectFormData) => {
      updateProjectMutation.mutate(
        {
          id: projectId,
          updates: {
            title: data.title.trim(),
            description: data.description.trim(),
            status: data.status,
          },
        },
        {
          onSuccess: (result) => {
            if (!isOfflineQueued(result)) {
              Toast.show({ type: 'success', text1: 'Projet mis a jour' });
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
                  : 'Modification impossible',
            });
          },
        },
      );
    },
    [updateProjectMutation, projectId, navigation],
  );

  const dataStatus = isLoading ? 'loading' : isError ? 'error' : 'success';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AppHeader title="Modifier le projet" />

      <StateRenderer
        status={dataStatus}
        error={isError ? (error as Error).message : null}
        onRetry={refetch}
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
            <View>
              <ControlledAppInput<EditProjectFormData>
                name="title"
                control={control}
                label="Titre"
                placeholder="Titre du projet"
              />

              <ControlledAppInput<EditProjectFormData>
                name="description"
                control={control}
                label="Description"
                placeholder="Decrivez le projet..."
                multiline
                numberOfLines={3}
              />

              <ControlledSelectField<EditProjectFormData, ProjectStatus>
                name="status"
                control={control}
                options={PROJECT_STATUS_OPTIONS}
                label="Statut"
                modalTitle="Statuts"
              />

              <PrimaryButton
                title="Enregistrer"
                onPress={handleSubmit(onSubmit)}
                loading={updateProjectMutation.isPending}
                disabled={updateProjectMutation.isPending}
                style={styles.submitButton}
              />
            </View>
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
