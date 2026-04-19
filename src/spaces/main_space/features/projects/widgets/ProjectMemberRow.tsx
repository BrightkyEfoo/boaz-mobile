import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { TrashIcon } from 'react-native-heroicons/outline';
import { Colors, Typography, Spacing, BorderRadius } from '@core/theme';
import { MemberContract } from '@core/contracts';
import { MemberAvatar } from '@spaces/main_space/features/members/widgets/MemberAvatar';

interface ProjectMemberRowProps {
  readonly member: MemberContract;
  readonly isOwner: boolean;
  readonly canRemove: boolean;
  readonly isRemoving: boolean;
  readonly onRemove: () => void;
}

/**
 * Ligne representant un membre dans la liste des membres d'un projet.
 * Affiche l'avatar, le nom, le role, un badge "Proprietaire" le cas echeant,
 * et une action de suppression si autorisee.
 */
export function ProjectMemberRow({
  member,
  isOwner,
  canRemove,
  isRemoving,
  onRemove,
}: ProjectMemberRowProps): React.ReactElement {
  return (
    <View style={styles.row}>
      <MemberAvatar
        name={member.displayName}
        avatarUrl={member.avatarUrl}
        size={40}
      />

      <View style={styles.infoContainer}>
        <Text style={styles.name} numberOfLines={1}>
          {member.displayName}
        </Text>
        <Text style={styles.role} numberOfLines={1}>
          {member.role}
        </Text>
      </View>

      {isOwner ? (
        <View style={styles.ownerBadge}>
          <Text style={styles.ownerBadgeText}>Proprietaire</Text>
        </View>
      ) : canRemove ? (
        <TouchableOpacity
          style={styles.removeButton}
          onPress={onRemove}
          disabled={isRemoving}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <TrashIcon size={18} color={Colors.error} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  infoContainer: {
    flex: 1,
  },
  name: {
    ...Typography.bodyMedium,
    color: Colors.textPrimary,
  },
  role: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  ownerBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.pill,
  },
  ownerBadgeText: {
    ...Typography.caption,
    color: Colors.textOnPrimary,
  },
  removeButton: {
    padding: Spacing.xs,
  },
});
