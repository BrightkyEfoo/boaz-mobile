import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ProfilePage } from '../pages/ProfilePage';

/* Definition du type des parametres pour la pile de navigation profil */
type ProfileStackParamList = {
  ProfileHome: undefined;
};

const Stack = createNativeStackNavigator<ProfileStackParamList>();

/**
 * Pile de navigation pour l'espace profil.
 * Contient uniquement l'ecran de profil pour le moment.
 */
export function ProfileStack(): React.ReactElement {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ProfileHome" component={ProfilePage} />
    </Stack.Navigator>
  );
}
