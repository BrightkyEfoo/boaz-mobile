import { useState, useEffect } from 'react';
import { networkService } from '@core/services/network.service';

/** Hook pour acceder a l'etat de connexion dans les composants */
export function useNetworkStatus(): boolean {
  const [isConnected, setIsConnected] = useState(networkService.isConnected());

  useEffect(() => {
    const unsubscribe = networkService.addListener(setIsConnected);
    return unsubscribe;
  }, []);

  return isConnected;
}
