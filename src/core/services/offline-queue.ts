import Toast from 'react-native-toast-message';
import { PendingActionKind } from '@core/contracts';
import { networkService } from './network.service';
import { syncService } from './sync.service';

/** Valeur retournee par une mutation quand elle est mise en file hors-ligne */
export interface OfflineQueued {
  readonly queued: true;
}

/** Sentinel partage : evite des allocations repetees */
export const OFFLINE_QUEUED: OfflineQueued = { queued: true };

/** Type guard pour detecter un resultat de mutation differee */
export function isOfflineQueued<T>(result: T | OfflineQueued): result is OfflineQueued {
  return (
    typeof result === 'object' &&
    result !== null &&
    (result as OfflineQueued).queued === true
  );
}

/**
 * Si l'appareil est hors-ligne, empile l'action pour rejeu ulterieur,
 * affiche un toast d'information et renvoie le sentinel `OFFLINE_QUEUED`.
 * Sinon renvoie `null` : la mutation doit s'executer normalement.
 */
export function enqueueIfOffline(
  kind: PendingActionKind,
  payload: Record<string, unknown>,
): OfflineQueued | null {
  if (networkService.isConnected()) return null;

  syncService.queueAction({ kind, payload });
  Toast.show({
    type: 'info',
    text1: 'Mise en attente',
    text2: 'Sera synchronisee au retour en ligne',
  });
  return OFFLINE_QUEUED;
}
