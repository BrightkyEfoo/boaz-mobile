import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import {
  FolderIcon,
  ClipboardDocumentListIcon,
  UserGroupIcon,
  CheckCircleIcon,
  BellIcon,
} from 'react-native-heroicons/outline';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '@spaces/auth_space/store/auth.store';
import { MemberAvatar } from '@spaces/main_space/features/members/widgets/MemberAvatar';
import { PermissionGate } from '@core/components/PermissionGate';
import { PrimaryButton } from '@core/components/PrimaryButton';
import { StatCard } from '../widgets/StatCard';
import { Colors, Typography, Spacing, BorderRadius } from '@core/theme';

const STAT_ICON_SIZE = 24;

export function DashboardPage(): React.ReactElement {
  const navigation = useNavigation<any>();
  const currentUser = useAuthStore((state) => state.user);
  const displayName = currentUser
    ? `${currentUser.firstName} ${currentUser.lastName}`
    : 'Utilisateur';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Header : avatar + nom + cloche */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.headerLeft}
            onPress={() => navigation.navigate('Profile' as never)}
            activeOpacity={0.7}
          >
            <MemberAvatar
              name={displayName}
              size={44}
              avatarUrl={currentUser?.avatarUrl ?? null}
            />
            <Text style={styles.headerName}>{displayName}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.bellContainer}>
            <BellIcon size={24} color={Colors.secondary} />
            <View style={styles.bellBadge}>
              <Text style={styles.bellBadgeText}>3</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Message de bienvenue */}
        <View style={styles.greetingSection}>
          <Text style={styles.greetingTitle}>
            Bienvenue,
          </Text>
          <Text style={styles.greetingSubtitle}>
            Pret a gerer vos projets ?
          </Text>
        </View>

        {/* Grille de statistiques 2x2 */}
        <View style={styles.statsGrid}>
          <StatCard
            title="Projets actifs"
            value={3}
            icon={<FolderIcon size={STAT_ICON_SIZE} color={Colors.primary} />}
          />
          <StatCard
            title="Taches en cours"
            value={4}
            icon={
              <ClipboardDocumentListIcon
                size={STAT_ICON_SIZE}
                color={Colors.secondary}
              />
            }
          />
          <StatCard
            title="Membres"
            value={6}
            icon={<UserGroupIcon size={STAT_ICON_SIZE} color={Colors.success} />}
          />
          <StatCard
            title="Taches terminees"
            value={5}
            icon={
              <CheckCircleIcon size={STAT_ICON_SIZE} color={Colors.info} />
            }
          />
        </View>

        {/* Bouton creation projet (admin uniquement) */}
        <PermissionGate permission="project:create">
          <View style={styles.actionSection}>
            <PrimaryButton
              title="Nouveau projet"
              onPress={() => {
                Toast.show({ type: 'info', text1: 'Nouveau projet', text2: 'Creez et gerez vos projets' });
              }}
            />
          </View>
        </PermissionGate>

        {/* Statistiques avancees (admin uniquement) */}
        <PermissionGate permission="dashboard:stats">
          <View style={styles.advancedStatsSection}>
            <Text style={styles.sectionTitle}>Statistiques avancees</Text>
            <View style={styles.statsPlaceholder}>
              <Text style={styles.placeholderText}>
                Graphiques et indicateurs detailles
              </Text>
            </View>
          </View>
        </PermissionGate>

        {/* Projets recents */}
        <View style={styles.recentProjectsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Projets recents</Text>
            <TouchableOpacity>
              <Text style={styles.viewAllLink}>Voir tout</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: Spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  headerName: {
    ...Typography.h3,
    color: Colors.textPrimary,
  },
  bellContainer: {
    position: 'relative',
    padding: Spacing.xs,
  },
  bellBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: Colors.error,
    borderRadius: BorderRadius.full,
    width: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bellBadgeText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 10,
    color: Colors.textOnPrimary,
  },
  greetingSection: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  greetingTitle: {
    ...Typography.h2,
    color: Colors.textPrimary,
  },
  greetingSubtitle: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.md,
    gap: Spacing.md,
  },
  actionSection: {
    paddingHorizontal: Spacing.md,
    marginTop: Spacing.lg,
  },
  advancedStatsSection: {
    paddingHorizontal: Spacing.md,
    marginTop: Spacing.lg,
  },
  sectionTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  statsPlaceholder: {
    backgroundColor: Colors.surfaceVariant,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    alignItems: 'center',
  },
  placeholderText: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
  recentProjectsSection: {
    paddingHorizontal: Spacing.md,
    marginTop: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  viewAllLink: {
    ...Typography.buttonSmall,
    color: Colors.primary,
  },
});
