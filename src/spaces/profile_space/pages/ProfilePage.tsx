import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useAuthStore } from '@spaces/auth_space/store/auth.store';
import { MemberAvatar } from '@spaces/main_space/features/members/widgets/MemberAvatar';
import { PermissionGate } from '@core/components/PermissionGate';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing, BorderRadius } from '@core/theme';
import {
  UserCircleIcon,
  ShieldCheckIcon,
  InformationCircleIcon,
  ArrowRightOnRectangleIcon,
  ChevronRightIcon,
} from 'react-native-heroicons/outline';

/* Taille de l'avatar utilisateur en pixels */
const AVATAR_SIZE = 80;

/* Taille des icones dans les elements du menu */
const MENU_ICON_SIZE = 22;

/**
 * Page de profil utilisateur.
 * Affiche les informations, les permissions et les actions du compte.
 */
export function ProfilePage(): React.ReactElement {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  /* Deconnexion simple, sans confirmation */
  const handleLogout = (): void => {
    logout();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={styles.contentContainer}
    >
      {/* Section avatar et informations principales */}
      <View style={styles.headerSection}>
        <View style={styles.avatarContainer}>
          <MemberAvatar
            uri={user?.avatarUrl ?? undefined}
            name={user?.username ?? ''}
            size={AVATAR_SIZE}
          />
        </View>
        <Text style={styles.username}>{user?.username ?? ''}</Text>
        <Text style={styles.email}>{user?.email ?? ''}</Text>
      </View>

      {/* Section des permissions de l'utilisateur */}
      {user?.authorities && user.authorities.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Mes permissions</Text>
          <View style={styles.chipsContainer}>
            {user.authorities.map((authority) => (
              <View key={authority} style={styles.chip}>
                <Text style={styles.chipText}>{authority}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Separateur entre les permissions et le menu */}
      <View style={styles.divider} />

      {/* Elements du menu de navigation */}
      <View style={styles.section}>
        <MenuItem
          icon={<UserCircleIcon size={MENU_ICON_SIZE} color={Colors.textPrimary} />}
          label="Mon compte"
          onPress={() => {}}
        />

        <MenuItem
          icon={<ShieldCheckIcon size={MENU_ICON_SIZE} color={Colors.textPrimary} />}
          label="Assistance"
          onPress={() => {}}
        />

        {/* Visible uniquement pour les utilisateurs avec la permission member:manage */}
        <PermissionGate permission="member:manage">
          <MenuItem
            icon={<ShieldCheckIcon size={MENU_ICON_SIZE} color={Colors.textPrimary} />}
            label="Securite du compte"
            onPress={() => {}}
          />
        </PermissionGate>

        <MenuItem
          icon={
            <InformationCircleIcon size={MENU_ICON_SIZE} color={Colors.textPrimary} />
          }
          label="A propos de nous"
          onPress={() => {}}
        />
      </View>

      {/* Separateur avant la deconnexion */}
      <View style={styles.divider} />

      {/* Bouton de deconnexion */}
      <TouchableOpacity style={styles.logoutRow} onPress={handleLogout}>
        <ArrowRightOnRectangleIcon size={MENU_ICON_SIZE} color={Colors.error} />
        <Text style={styles.logoutText}>Deconnexion</Text>
      </TouchableOpacity>
    </ScrollView>
    </SafeAreaView>
  );
}

/* Props pour un element du menu */
interface MenuItemProps {
  readonly icon: React.ReactElement;
  readonly label: string;
  readonly onPress: () => void;
}

/**
 * Element de menu reutilisable avec icone, libelle et chevron.
 */
function MenuItem({ icon, label, onPress }: MenuItemProps): React.ReactElement {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <View style={styles.menuItemLeft}>
        {icon}
        <Text style={styles.menuItemLabel}>{label}</Text>
      </View>
      <ChevronRightIcon size={18} color={Colors.textTertiary} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  contentContainer: {
    paddingTop: Spacing.xxl,
    paddingBottom: Spacing.xxl,
  },

  /* En-tete avec avatar */
  headerSection: {
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  avatarContainer: {
    marginBottom: Spacing.md,
  },
  username: {
    ...Typography.h3,
    color: Colors.textPrimary,
  },
  email: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },

  /* Section generique */
  section: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  sectionTitle: {
    ...Typography.label,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },

  /* Chips de permissions */
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chip: {
    backgroundColor: Colors.primaryLight + '1A',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.pill,
  },
  chipText: {
    ...Typography.caption,
    color: Colors.primary,
  },

  /* Separateur */
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
    marginHorizontal: Spacing.lg,
    marginVertical: Spacing.sm,
  },

  /* Element du menu */
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  menuItemLabel: {
    ...Typography.bodyMedium,
    color: Colors.textPrimary,
  },

  /* Bouton de deconnexion */
  logoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  logoutText: {
    ...Typography.bodyMedium,
    color: Colors.error,
  },
});
