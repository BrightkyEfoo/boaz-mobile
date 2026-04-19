import React from 'react';
import { View, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuthStore } from '@spaces/auth_space/store/auth.store';
import { SplashPage } from '@spaces/auth_space/pages/SplashPage';
import { AuthStack } from '@spaces/auth_space/navigation/AuthStack';
import { MainTabNavigator } from './MainTabNavigator';
import { ProfileStack } from '@spaces/profile_space/navigation/ProfileStack';
import { OfflineBanner } from '@core/components/OfflineBanner';
import { SyncIndicator } from '@core/components/SyncIndicator';

/** Types des routes racines de l'application */
type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  Profile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

/** Options partagees : en-tete masque pour toutes les routes */
const screenOptionsWithoutHeader = { headerShown: false } as const;

/**
 * Navigateur racine de l'application.
 * Bascule entre le flux d'authentification et l'espace principal
 * en fonction de l'etat d'authentification du store.
 */
export function RootNavigator(): React.ReactElement {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const authStatus = useAuthStore((state) => state.status);

  /* Affiche l'ecran de demarrage pendant la restauration de session */
  if (authStatus === 'loading') {
    return <SplashPage />;
  }

  return (
    <NavigationContainer>
      <View style={styles.root}>
        <View style={styles.navigatorWrapper}>
          <Stack.Navigator screenOptions={screenOptionsWithoutHeader}>
            {isAuthenticated ? (
              <>
                <Stack.Screen name="Main" component={MainTabNavigator} />
                <Stack.Screen name="Profile" component={ProfileStack} />
              </>
            ) : (
              <Stack.Screen name="Auth" component={AuthStack} />
            )}
          </Stack.Navigator>
        </View>
        {/* Bandeaux globaux, toujours places sous la navigation, visibles sur toutes les pages */}
        <SyncIndicator />
        <OfflineBanner />
      </View>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  navigatorWrapper: {
    flex: 1,
  },
});
