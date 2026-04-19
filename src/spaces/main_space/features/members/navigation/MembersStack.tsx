import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MemberListPage } from '../pages/MemberListPage';

/** Definition des parametres de route pour la pile de navigation des membres */
export type MembersStackParamList = {
  MemberList: undefined;
};

const Stack = createNativeStackNavigator<MembersStackParamList>();

/**
 * Navigateur de pile pour la fonctionnalite des membres.
 * Contient la liste des membres de l'equipe.
 */
export function MembersStack(): React.ReactElement {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MemberList" component={MemberListPage} />
    </Stack.Navigator>
  );
}
