import NetInfo, { NetInfoState } from '@react-native-community/netinfo';

type NetworkListener = (isConnected: boolean) => void;

/**
 * Service de detection de connectivite reseau.
 * Notifie les abonnes lors des changements de connexion.
 */
class NetworkService {
  private listeners: Set<NetworkListener> = new Set();
  private currentState: boolean = true;
  private unsubscribe: (() => void) | null = null;

  /** Demarre l'ecoute des changements reseau */
  start(): void {
    this.unsubscribe = NetInfo.addEventListener((state: NetInfoState) => {
      const isConnected = state.isConnected ?? false;
      if (isConnected !== this.currentState) {
        this.currentState = isConnected;
        this.listeners.forEach((listener) => listener(isConnected));
      }
    });
  }

  /** Arrete l'ecoute des changements reseau */
  stop(): void {
    this.unsubscribe?.();
    this.unsubscribe = null;
  }

  /** Retourne l'etat actuel de la connexion */
  isConnected(): boolean {
    return this.currentState;
  }

  /** Enregistre un ecouteur de changement de connexion */
  addListener(listener: NetworkListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}

export const networkService = new NetworkService();
