import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { UserPlusIcon } from 'react-native-heroicons/outline';
import Toast from 'react-native-toast-message';
import { Colors, Typography, Spacing, BorderRadius } from '@core/theme';
import { MemberContract } from '@core/contracts';
import { PermissionGate } from '@core/components/PermissionGate';
import { usePermission } from '@core/hooks/usePermission';
import { isOfflineQueued } from '@core/services/offline-queue';
import {
  useProjectMembers,
  useAddProjectMember,
  useRemoveProjectMember,
} from '../hooks/useProjects';
import { ProjectMemberRow } from './ProjectMemberRow';
import { AddProjectMemberModal } from './AddProjectMemberModal';

interface ProjectMembersSectionProps {
  readonly projectId: string;
  readonly ownerId: string;
}

/**
 * Section affichant la liste des membres d'un projet et permettant
 * leur gestion (ajout / retrait) pour les utilisateurs autorises.
 */
export function ProjectMembersSection({
  projectId,
  ownerId,
}: ProjectMembersSectionProps): React.ReactElement {
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);

  const canManageMembers = usePermission('member:manage');

  const {
    data: members,
    isLoading,
    isError,
  } = useProjectMembers(projectId);

  const addMemberMutation = useAddProjectMember();
  const removeMemberMutation = useRemoveProjectMember();

  const memberIds = useMemo(
    () => (members ?? []).map((member) => member.id),
    [members],
  );

  const openAddModal = useCallback(() => setIsAddModalVisible(true), []);
  const closeAddModal = useCallback(() => setIsAddModalVisible(false), []);

  const handleAddMember = useCallback(
    (memberId: string) => {
      addMemberMutation.mutate(
        { projectId, memberId },
        {
          onSuccess: (result) => {
            if (!isOfflineQueued(result)) {
              Toast.show({ type: 'success', text1: 'Membre ajoute' });
            }
            setIsAddModalVisible(false);
          },
          onError: (error) => {
            Toast.show({
              type: 'error',
              text1: 'Erreur',
              text2: error instanceof Error ? error.message : 'Ajout impossible',
            });
          },
        },
      );
    },
    [addMemberMutation, projectId],
  );

  const confirmRemoveMember = useCallback(
    (member: MemberContract) => {
      Alert.alert(
        'Retirer le membre',
        `Retirer ${member.displayName} de ce projet ?`,
        [
          { text: 'Annuler', style: 'cancel' },
          {
            text: 'Retirer',
            style: 'destructive',
            onPress: () => {
              removeMemberMutation.mutate(
                { projectId, memberId: member.id },
                {
                  onSuccess: (result) => {
                    if (!isOfflineQueued(result)) {
                      Toast.show({ type: 'success', text1: 'Membre retire' });
                    }
                  },
                  onError: (error) => {
                    Toast.show({
                      type: 'error',
                      text1: 'Erreur',
                      text2:
                        error instanceof Error
                          ? error.message
                          : 'Retrait impossible',
                    });
                  },
                },
              );
            },
          },
        ],
      );
    },
    [removeMemberMutation, projectId],
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.sectionTitle}>
          Membres{members ? ` (${members.length})` : ''}
        </Text>
        <PermissionGate permission="member:manage">
          <TouchableOpacity
            style={styles.addButton}
            onPress={openAddModal}
            activeOpacity={0.7}
          >
            <UserPlusIcon size={18} color={Colors.primary} />
            <Text style={styles.addButtonText}>Ajouter</Text>
          </TouchableOpacity>
        </PermissionGate>
      </View>

      {isLoading && (
        <Text style={styles.stateText}>Chargement des membres...</Text>
      )}

      {isError && (
        <Text style={[styles.stateText, styles.errorText]}>
          Impossible de charger les membres.
        </Text>
      )}

      {!isLoading && !isError && (members?.length ?? 0) === 0 && (
        <Text style={styles.stateText}>Aucun membre pour le moment.</Text>
      )}

      <View>
        {members?.map((member) => (
          <ProjectMemberRow
            key={member.id}
            member={member}
            isOwner={member.id === ownerId}
            canRemove={canManageMembers}
            isRemoving={removeMemberMutation.isPending}
            onRemove={() => confirmRemoveMember(member)}
          />
        ))}
      </View>

      <AddProjectMemberModal
        visible={isAddModalVisible}
        onClose={closeAddModal}
        onSelect={handleAddMember}
        excludedMemberIds={memberIds}
        isSubmitting={addMemberMutation.isPending}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: BorderRadius.pill,
  },
  addButtonText: {
    ...Typography.buttonSmall,
    color: Colors.primary,
  },
  stateText: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    paddingVertical: Spacing.sm,
  },
  errorText: {
    color: Colors.error,
  },
});
