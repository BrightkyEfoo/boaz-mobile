import { useState, useEffect } from 'react';
import { syncService } from '@core/services/sync.service';

/** Hook pour suivre l'etat de synchronisation */
export function useSyncStatus(): boolean {
  const [isSyncing, setIsSyncing] = useState(syncService.getIsSyncing());

  useEffect(() => {
    const unsubscribe = syncService.addListener(setIsSyncing);
    return unsubscribe;
  }, []);

  return isSyncing;
}
