import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ProjectListPage } from '../pages/ProjectListPage';
import { ProjectDetailPage } from '../pages/ProjectDetailPage';
import { EditProjectPage } from '../pages/EditProjectPage';

/** Types des routes de la pile de navigation Projets */
export type ProjectsStackParamList = {
  ProjectList: undefined;
  ProjectDetail: { projectId: string };
  EditProject: { projectId: string };
};

const Stack = createNativeStackNavigator<ProjectsStackParamList>();

/**
 * Pile de navigation pour le module Projets.
 * Contient la liste, le detail et l'edition d'un projet.
 */
export function ProjectsStack(): React.ReactElement {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ProjectList" component={ProjectListPage} />
      <Stack.Screen name="ProjectDetail" component={ProjectDetailPage} />
      <Stack.Screen name="EditProject" component={EditProjectPage} />
    </Stack.Navigator>
  );
}
