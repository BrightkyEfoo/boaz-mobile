import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TaskListPage } from '../pages/TaskListPage';
import { TaskDetailPage } from '../pages/TaskDetailPage';
import { CreateTaskPage } from '../pages/CreateTaskPage';

/** Definition des parametres de route pour la pile de navigation des taches */
export type TasksStackParamList = {
  TaskList: undefined;
  TaskDetail: { taskId: string };
  CreateTask: { projectId?: string } | undefined;
};

const Stack = createNativeStackNavigator<TasksStackParamList>();

/**
 * Navigateur de pile pour la fonctionnalite des taches.
 * Contient la liste, le detail et la creation d'une tache.
 */
export function TasksStack(): React.ReactElement {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="TaskList" component={TaskListPage} />
      <Stack.Screen name="TaskDetail" component={TaskDetailPage} />
      <Stack.Screen name="CreateTask" component={CreateTaskPage} />
    </Stack.Navigator>
  );
}
