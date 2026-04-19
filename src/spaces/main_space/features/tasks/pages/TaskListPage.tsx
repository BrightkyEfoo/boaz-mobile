import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Colors, Spacing, BorderRadius, Shadow } from '@core/theme';
import { TaskContract, TaskStatus, TaskFilters } from '@core/contracts';
import { useTasks } from '../hooks/useTasks';
import { StateRenderer } from '@core/components/StateRenderer';
import { PermissionGate } from '@core/components/PermissionGate';
import { AppInput } from '@core/components/AppInput';
import { FilterChip } from '@core/components/FilterChip';
import { EmptyState } from '@core/components/EmptyState';
import { PlusIcon } from 'react-native-heroicons/outline';
import { TaskCard } from '../widgets/TaskCard';

/** Definition d'un filtre de statut avec son libelle et sa valeur */
interface StatusFilterOption {
  readonly label: string;
  readonly value: TaskStatus | undefined;
}

/** Liste des filtres de statut disponibles */
const STATUS_FILTER_OPTIONS: ReadonlyArray<StatusFilterOption> = [
  { label: 'Toutes', value: undefined },
  { label: 'A faire', value: 'a_faire' },
  { label: 'En cours', value: 'en_cours' },
  { label: 'En revue', value: 'en_revue' },
  { label: 'Terminees', value: 'terminee' },
];

/**
 * Page principale de la liste des taches.
 * Affiche toutes les taches avec barre de recherche, filtres par statut,
 * tirage pour rafraichir et bouton de creation conditionnel.
 */
export function TaskListPage(): React.ReactElement {
  const navigation = useNavigation();

  /** Texte de recherche saisi par l'utilisateur */
  const [searchQuery, setSearchQuery] = useState('');

  /** Statut selectionne dans les filtres */
  const [selectedStatus, setSelectedStatus] = useState<TaskStatus | undefined>(
    undefined,
  );

  /** Construction des filtres a partir de l'etat local */
  const activeFilters: TaskFilters = useMemo(
    () => ({
      status: selectedStatus,
      search: searchQuery.trim() || undefined,
    }),
    [selectedStatus, searchQuery],
  );

  /** Requete pour recuperer les taches depuis le depot */
  const {
    data: taskResponse,
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  } = useTasks(activeFilters);

  /** Determine le statut a transmettre au StateRenderer */
  const dataStatus = isLoading ? 'loading' : isError ? 'error' : 'success';

  /** Liste des taches recuperees */
  const taskList = taskResponse?.items ?? [];

  /** Navigation vers le detail d'une tache */
  const handleTaskPress = useCallback(
    (taskId: string) => {
      (navigation as any).navigate('TaskDetail', { taskId });
    },
    [navigation],
  );

  /** Rendu d'une carte de tache dans la FlatList */
  const renderTaskItem = useCallback(
    ({ item }: { item: TaskContract }) => (
      <TaskCard task={item} onPress={() => handleTaskPress(item.id)} />
    ),
    [handleTaskPress],
  );

  /** Extracteur de cle unique pour chaque element de la liste */
  const keyExtractor = useCallback(
    (item: TaskContract) => item.id,
    [],
  );

  /** Ouverture de l'ecran de creation de tache (sans projet pre-selectionne) */
  const handleCreateTask = useCallback(() => {
    (navigation as any).navigate('CreateTask');
  }, [navigation]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Barre de recherche */}
      <View style={styles.searchContainer}>
        <AppInput
          placeholder="Rechercher une tache..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          containerStyle={styles.searchInput}
        />
      </View>

      {/* Filtres par statut */}
      <View style={styles.filtersContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContent}
        >
          {STATUS_FILTER_OPTIONS.map((filterOption) => (
            <FilterChip
              key={filterOption.label}
              label={filterOption.label}
              selected={selectedStatus === filterOption.value}
              onPress={() => setSelectedStatus(filterOption.value)}
            />
          ))}
        </ScrollView>
      </View>

      {/* Contenu principal avec gestion des etats */}
      <StateRenderer
        status={dataStatus}
        error={isError ? (error as Error).message : null}
        onRetry={refetch}
      >
        <FlatList
          data={taskList}
          renderItem={renderTaskItem}
          keyExtractor={keyExtractor}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshing={isRefetching}
          onRefresh={refetch}
          ListEmptyComponent={
            <EmptyState
              title="Aucune tache"
              message="Aucune tache ne correspond a vos criteres de recherche."
            />
          }
        />
      </StateRenderer>

      {/* Bouton flottant de creation, conditionnel a la permission */}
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
  searchContainer: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
  },
  searchInput: {
    marginBottom: 0,
  },
  filtersContainer: {
    paddingVertical: Spacing.sm,
  },
  filtersContent: {
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
  },
  listContent: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xxl,
    flexGrow: 1,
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
