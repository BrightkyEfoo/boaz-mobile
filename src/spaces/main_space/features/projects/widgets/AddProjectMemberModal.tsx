import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Pressable,
} from 'react-native';
import { XMarkIcon } from 'react-native-heroicons/outline';
import { Colors, Typography, Spacing, BorderRadius, Shadow } from '@core/theme';
import { MemberContract } from '@core/contracts';
import { AppInput } from '@core/components/AppInput';
import { EmptyState } from '@core/components/EmptyState';
import { MemberAvatar } from '@spaces/main_space/features/members/widgets/MemberAvatar';
import { useMembers } from '@spaces/main_space/features/members/hooks/useMembers';

interface AddProjectMemberModalProps {
  readonly visible: boolean;
  readonly onClose: () => void;
  readonly onSelect: (memberId: string) => void;
  readonly excludedMemberIds: ReadonlyArray<string>;
  readonly isSubmitting: boolean;
}

/**
 * Modal de selection d'un membre a ajouter a un projet.
 * Affiche uniquement les membres qui ne sont pas deja assignes,
 * avec une recherche par nom.
 */
export function AddProjectMemberModal({
  visible,
  onClose,
  onSelect,
  excludedMemberIds,
  isSubmitting,
}: AddProjectMemberModalProps): React.ReactElement {
  const [searchQuery, setSearchQuery] = useState('');

  const { data: membersResponse, isLoading } = useMembers();

  /* Filtrage : on exclut les membres deja assignes puis on applique la recherche */
  const availableMembers = useMemo(() => {
    const allMembers = membersResponse?.items ?? [];
    const notAssigned = allMembers.filter(
      (member) => !excludedMemberIds.includes(member.id),
    );
    const trimmed = searchQuery.trim().toLowerCase();
    if (!trimmed) return notAssigned;
    return notAssigned.filter(
      (member) =>
        member.displayName.toLowerCase().includes(trimmed) ||
        member.email.toLowerCase().includes(trimmed) ||
        member.role.toLowerCase().includes(trimmed),
    );
  }, [membersResponse, excludedMemberIds, searchQuery]);

  const keyExtractor = useCallback((item: MemberContract) => item.id, []);

  const renderItem = useCallback(
    ({ item }: { item: MemberContract }) => (
      <TouchableOpacity
        style={styles.memberRow}
        onPress={() => onSelect(item.id)}
        disabled={isSubmitting}
        activeOpacity={0.7}
      >
        <MemberAvatar
          name={item.displayName}
          avatarUrl={item.avatarUrl}
          size={40}
        />
        <View style={styles.memberInfo}>
          <Text style={styles.memberName} numberOfLines={1}>
            {item.displayName}
          </Text>
          <Text style={styles.memberRole} numberOfLines={1}>
            {item.role} - {item.department}
          </Text>
        </View>
      </TouchableOpacity>
    ),
    [onSelect, isSubmitting],
  );

  const handleClose = useCallback(() => {
    if (!isSubmitting) {
      setSearchQuery('');
      onClose();
    }
  }, [isSubmitting, onClose]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <Pressable style={styles.backdrop} onPress={handleClose}>
        <Pressable
          style={styles.modalCard}
          onPress={(event) => event.stopPropagation()}
        >
          <View style={styles.header}>
            <Text style={styles.title}>Ajouter un membre</Text>
            <TouchableOpacity
              onPress={handleClose}
              disabled={isSubmitting}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <XMarkIcon size={22} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <AppInput
            placeholder="Rechercher un membre..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            containerStyle={styles.searchInput}
            autoCapitalize="none"
          />

          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator color={Colors.primary} size="large" />
            </View>
          ) : (
            <FlatList
              data={availableMembers}
              keyExtractor={keyExtractor}
              renderItem={renderItem}
              style={styles.list}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                <EmptyState
                  title="Aucun membre disponible"
                  message={
                    searchQuery
                      ? 'Aucun membre ne correspond a votre recherche.'
                      : 'Tous les membres sont deja assignes a ce projet.'
                  }
                />
              }
            />
          )}

          {isSubmitting && (
            <View style={styles.submittingOverlay}>
              <ActivityIndicator color={Colors.primary} size="small" />
              <Text style={styles.submittingText}>Ajout en cours...</Text>
            </View>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
  },
  modalCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    maxHeight: '80%',
    ...Shadow.card,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  title: {
    ...Typography.h3,
    color: Colors.textPrimary,
  },
  searchInput: {
    marginBottom: Spacing.sm,
  },
  list: {
    flexGrow: 0,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    ...Typography.bodyMedium,
    color: Colors.textPrimary,
  },
  memberRole: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  loadingContainer: {
    paddingVertical: Spacing.xl,
    alignItems: 'center',
  },
  submittingOverlay: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingTop: Spacing.sm,
  },
  submittingText: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
});
