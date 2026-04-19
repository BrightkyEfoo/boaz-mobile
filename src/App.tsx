import React, { useEffect } from 'react';
import {
  useFonts,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from '@expo-google-fonts/poppins';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider, onlineManager } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import { toastConfig } from '@core/components/ToastConfig';
import { StatusBar } from 'expo-status-bar';
import { networkService } from '@core/services/network.service';
import { syncService } from '@core/services/sync.service';
import { useAuthStore } from '@spaces/auth_space/store/auth.store';
import { RootNavigator } from '@spaces/main_space/navigation/RootNavigator';
import { SplashPage } from '@spaces/auth_space/pages/SplashPage';

/* Instance unique du client de requetes, creee en dehors du composant */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      /* Les queries conservent leurs resultats quand on passe hors-ligne */
      networkMode: 'offlineFirst',
    },
    mutations: {
      /* Les mutations ne s'executent qu'en ligne ; le queueing offline est gere par syncService */
      networkMode: 'always',
    },
  },
});

/* Synchronisation de onlineManager avec notre service reseau pour que
   React Query reprenne automatiquement a la reconnexion */
onlineManager.setEventListener((setOnline) => {
  return networkService.addListener((isConnected) => setOnline(isConnected));
});

/**
 * Composant racine de l'application.
 * Configure les polices, les services reseau et fournit les providers globaux.
 */
export default function App(): React.ReactElement {
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  const restoreSession = useAuthStore((state) => state.restoreSession);

  useEffect(() => {
    /* Demarrage des services au montage de l'application */
    networkService.start();
    syncService.initialize(queryClient);
    /* Etat initial de React Query : aligne sur l'etat reseau actuel */
    onlineManager.setOnline(networkService.isConnected());
    restoreSession();

    /* Nettoyage a la destruction du composant */
    return () => {
      networkService.stop();
    };
  }, [restoreSession]);

  /* Affichage du splash tant que les polices ne sont pas chargees */
  if (!fontsLoaded) {
    return <SplashPage />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style="auto" />
          <RootNavigator />
          <Toast config={toastConfig} />
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
