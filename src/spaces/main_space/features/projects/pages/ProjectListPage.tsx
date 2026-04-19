import React, { useState, useCallback } from 'react';
import { View, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import { MagnifyingGlassIcon, PlusIcon } from 'react-native-heroicons/outline';
import { useProjects } from '../hooks/useProjects';
import { ProjectContract, ProjectStatus, ProjectFilters } from '@core/contracts';
import { AppInput } from '@core/components/AppInput';
import { FilterChip } from '@core/components/FilterChip';
import { StateRenderer } from '@core/components/StateRenderer';
import { PermissionGate } from '@core/components/PermissionGate';
import { EmptyState } from '@core/components/EmptyState';
import { ProjectCard } from '../widgets/ProjectCard';
import { Colors, Spacing, Shadow, BorderRadius } from '@core/theme';

/** Definition des filtres de statut disponibles */
interface StatusFilterOption {
  readonly label: string;
  readonly value: ProjectStatus | undefined;
}

const STATUS_FILTER_OPTIONS: ReadonlyArray<StatusFilterOption> = [
  { label: 'Tous', value: undefined },
  { label: 'Actifs', value: 'actif' },
  { label: 'En pause', value: 'en_pause' },
  { label: 'Termines', value: 'termine' },
];

/** Taille de l'icone du bouton d'action flottant */
const FAB_ICON_SIZE = 28;

/**
 * Page de liste des projets.
 * Permet la recherche, le filtrage par statut et la navigation
 * vers le detail d'un projet.
 */
export function ProjectListPage(): React.ReactElement {
  const navigation = useNavigation<any>();

  /* Etat local des filtres */
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<
    ProjectStatus | undefined
  >(undefined);

  /** Construction de l'objet filtre pour la requete */
  const activeFilters: ProjectFilters = {
    search: searchQuery || undefined,
    status: selectedStatus,
  };

  /* Requete de recuperation des projets */
  const {
    data: projectsResponse,
    isLoading,
    isError,
    error,
    refetch,
  } = useProjects(activeFilters);

  /** Liste des projets retournee par la requete */
  const projectsList = projectsResponse?.items ?? [];

  /** Determination du statut pour le StateRenderer */
  const dataStatus = isLoading
    ? 'loading'
    : isError
      ? 'error'
      : 'success';

  /** Navigation vers la page de detail d'un projet */
  const handleProjectPress = useCallback(
    (project: ProjectContract) => {
      navigation.navigate('ProjectDetail', { projectId: project.id });
    },
    [navigation],
  );

  /** Rendu d'un element de la liste */
  const renderProjectItem = useCallback(
    ({ item }: { item: ProjectContract }) => (
      <ProjectCard
        project={item}
        onPress={() => handleProjectPress(item)}
      />
    ),
    [handleProjectPress],
  );

  /** Extraction de la cle unique pour chaque element */
  const extractProjectKey = useCallback(
    (item: ProjectContract) => item.id,
    [],
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Barre de recherche */}
      <View style={styles.searchSection}>
        <AppInput
          placeholder="Rechercher un projet..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          rightIcon={
            <MagnifyingGlassIcon size={20} color={Colors.textTertiary} />
          }
          containerStyle={styles.searchInput}
        />
      </View>

      {/* Filtres par statut */}
      <View style={styles.filterRow}>
        {STATUS_FILTER_OPTIONS.map((filterOption) => (
          <FilterChip
            key={filterOption.label}
            label={filterOption.label}
            selected={selectedStatus === filterOption.value}
            onPress={() => setSelectedStatus(filterOption.value)}
          />
        ))}
      </View>

      {/* Contenu principal avec gestion des etats */}
      <StateRenderer
        status={dataStatus}
        error={error instanceof Error ? error.message : null}
        onRetry={refetch}
      >
        <FlatList
          data={projectsList}
          renderItem={renderProjectItem}
          keyExtractor={extractProjectKey}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshing={isLoading}
          onRefresh={refetch}
          ListEmptyComponent={
            <EmptyState
              title="Aucun projet"
              message="Aucun projet ne correspond a vos criteres de recherche."
            />
          }
        />
      </StateRenderer>

      {/* Bouton d'action flottant pour creer un projet */}
      <PermissionGate permission="project:create">
        <TouchableOpacity
          style={styles.fabButton}
          activeOpacity={0.8}
          onPress={() => {
            Toast.show({
              type: 'info',
              text1: 'Nouveau projet',
              text2: 'Appuyez pour creer un nouveau projet',
            });
          }}
        >
          <PlusIcon size={FAB_ICON_SIZE} color={Colors.textOnPrimary} />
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
  searchSection: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
  },
  searchInput: {
    marginBottom: Spacing.sm,
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  listContent: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  fabButton: {
    position: 'absolute',
    bottom: Spacing.lg,
    right: Spacing.lg,
    width: 56,
    height: 56,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.button,
  },
});
