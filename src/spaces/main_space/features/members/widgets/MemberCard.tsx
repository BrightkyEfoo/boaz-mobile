import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing, BorderRadius, Shadow } from '@core/theme';
import { MemberContract } from '@core/contracts';
import { StatusBadge } from '@core/components/StatusBadge';
import { MemberAvatar } from './MemberAvatar';

interface MemberCardProps {
  readonly member: MemberContract;
  readonly onPress: () => void;
}

/**
 * Carte representant un membre dans la liste.
 * Affiche l'avatar, le nom, le role, le departement et le nombre de projets.
 */
export function MemberCard({
  member,
  onPress,
}: MemberCardProps): React.ReactElement {
  /** Libelle du compteur de projets */
  const projectCountLabel = `${member.projectCount} projet${member.projectCount > 1 ? 's' : ''}`;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* Avatar du membre a gauche */}
      <MemberAvatar name={member.displayName} avatarUrl={member.avatarUrl} />

      {/* Informations du membre a droite de l'avatar */}
      <View style={styles.infoContainer}>
        {/* Nom du membre */}
        <Text style={styles.memberName} numberOfLines={1}>
          {member.displayName}
        </Text>

        {/* Role du membre */}
        <Text style={styles.memberRole} numberOfLines={1}>
          {member.role}
        </Text>

        {/* Ligne avec badge departement et nombre de projets */}
        <View style={styles.bottomRow}>
          <StatusBadge label={member.department} variant="info" />
          <Text style={styles.projectCount}>{projectCountLabel}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    gap: Spacing.md,
    ...Shadow.card,
  },
  infoContainer: {
    flex: 1,
  },
  memberName: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  memberRole: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  projectCount: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
});
