import React, { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  HomeIcon,
  FolderIcon,
  ClipboardDocumentListIcon,
  UserGroupIcon,
} from 'react-native-heroicons/outline';
import { permissionService } from '@core/services/permission.service';
import { useAuthStore } from '@spaces/auth_space/store/auth.store';
import { Colors } from '@core/theme';
import { DashboardPage } from '../features/dashboard/pages/DashboardPage';
import { ProjectsStack } from '../features/projects/navigation/ProjectsStack';
import { TasksStack } from '@spaces/main_space/features/tasks/navigation/TasksStack';
import { MembersStack } from '@spaces/main_space/features/members/navigation/MembersStack';

/** Types des onglets principaux */
type MainTabParamList = {
  Accueil: undefined;
  Projets: undefined;
  Taches: undefined;
  Equipe: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

/** Taille des icones d'onglets */
const TAB_ICON_SIZE = 22;

/** Couleur active des onglets */
const ACTIVE_TAB_COLOR = Colors.tabBarActive;

/** Couleur inactive des onglets */
const INACTIVE_TAB_COLOR = Colors.tabBarInactive;

/**
 * Navigateur a onglets principal.
 * Les onglets sont conditionnes par les permissions de l'utilisateur.
 * Chaque onglet ne s'affiche que si l'utilisateur possede le droit de lecture correspondant.
 */
export function MainTabNavigator(): React.ReactElement {
  /* Souscription au store pour declencher un nouveau rendu quand l'utilisateur change */
  const currentUser = useAuthStore((state) => state.user);

  /* Calcul des droits d'acces aux differentes sections */
  const canReadProjects = useMemo(
    () => permissionService.hasPermission('project:read'),
    [currentUser],
  );
  const canReadTasks = useMemo(
    () => permissionService.hasPermission('task:read'),
    [currentUser],
  );
  const canReadMembers = useMemo(
    () => permissionService.hasPermission('member:read'),
    [currentUser],
  );

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: ACTIVE_TAB_COLOR,
        tabBarInactiveTintColor: INACTIVE_TAB_COLOR,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
      }}
    >
      {/* Onglet Accueil : toujours visible */}
      <Tab.Screen
        name="Accueil"
        component={DashboardPage}
        options={{
          tabBarIcon: ({ color }) => (
            <HomeIcon size={TAB_ICON_SIZE} color={color} />
          ),
        }}
      />

      {/* Onglet Projets : visible si permission project:read */}
      {canReadProjects && (
        <Tab.Screen
          name="Projets"
          component={ProjectsStack}
          options={{
            tabBarIcon: ({ color }) => (
              <FolderIcon size={TAB_ICON_SIZE} color={color} />
            ),
          }}
        />
      )}

      {/* Onglet Taches : visible si permission task:read */}
      {canReadTasks && (
        <Tab.Screen
          name="Taches"
          component={TasksStack}
          options={{
            tabBarIcon: ({ color }) => (
              <ClipboardDocumentListIcon size={TAB_ICON_SIZE} color={color} />
            ),
          }}
        />
      )}

      {/* Onglet Equipe : visible si permission member:read */}
      {canReadMembers && (
        <Tab.Screen
          name="Equipe"
          component={MembersStack}
          options={{
            tabBarIcon: ({ color }) => (
              <UserGroupIcon size={TAB_ICON_SIZE} color={color} />
            ),
          }}
        />
      )}
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.surface,
    borderTopColor: Colors.divider,
    borderTopWidth: 1,
    paddingBottom: 4,
    height: 60,
  },
  tabBarLabel: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 11,
  },
});
