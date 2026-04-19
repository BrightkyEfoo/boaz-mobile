import React, { useState, useCallback, useMemo } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { Colors, Spacing } from '@core/theme';
import { MemberContract, MemberFilters } from '@core/contracts';
import { useMembers } from '../hooks/useMembers';
import { StateRenderer } from '@core/components/StateRenderer';
import { AppInput } from '@core/components/AppInput';
import { EmptyState } from '@core/components/EmptyState';
import { MemberCard } from '../widgets/MemberCard';

/**
 * Page de la liste des membres de l'equipe.
 * Affiche tous les membres avec une barre de recherche
 * et une gestion des etats de chargement via StateRenderer.
 */
export function MemberListPage(): React.ReactElement {
  /** Texte de recherche saisi par l'utilisateur */
  const [searchQuery, setSearchQuery] = useState('');

  /** Construction des filtres a partir de l'etat local */
  const activeFilters: MemberFilters = useMemo(
    () => ({
      search: searchQuery.trim() || undefined,
    }),
    [searchQuery],
  );

  /** Requete pour recuperer les membres depuis le depot */
  const {
    data: memberResponse,
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  } = useMembers(activeFilters);

  /** Determine le statut a transmettre au StateRenderer */
  const dataStatus = isLoading ? 'loading' : isError ? 'error' : 'success';

  /** Liste des membres recuperes */
  const memberList = memberResponse?.items ?? [];

  /** Navigation vers le detail d'un membre */
  const handleMemberPress = useCallback((_memberId: string) => {
    Toast.show({ type: 'info', text1: 'Detail du membre', text2: 'Consultez le profil du membre' });
  }, []);

  /** Rendu d'une carte de membre dans la FlatList */
  const renderMemberItem = useCallback(
    ({ item }: { item: MemberContract }) => (
      <MemberCard
        member={item}
        onPress={() => handleMemberPress(item.id)}
      />
    ),
    [handleMemberPress],
  );

  /** Extracteur de cle unique pour chaque element de la liste */
  const keyExtractor = useCallback(
    (item: MemberContract) => item.id,
    [],
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Barre de recherche */}
      <View style={styles.searchContainer}>
        <AppInput
          placeholder="Rechercher un membre..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          containerStyle={styles.searchInput}
        />
      </View>

      {/* Contenu principal avec gestion des etats */}
      <StateRenderer
        status={dataStatus}
        error={isError ? (error as Error).message : null}
        onRetry={refetch}
      >
        <FlatList
          data={memberList}
          renderItem={renderMemberItem}
          keyExtractor={keyExtractor}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshing={isRefetching}
          onRefresh={refetch}
          ListEmptyComponent={
            <EmptyState
              title="Aucun membre"
              message="Aucun membre ne correspond a vos criteres de recherche."
            />
          }
        />
      </StateRenderer>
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
  listContent: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xxl,
    flexGrow: 1,
  },
});
