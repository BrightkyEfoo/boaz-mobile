import NetInfo from '@react-native-community/netinfo';
import { networkService } from '@core/services/network.service';

type NetInfoCallback = (state: { isConnected: boolean }) => void;

describe('NetworkService', () => {
  let registeredCallback: NetInfoCallback | null;

  beforeEach(() => {
    registeredCallback = null;
    jest.clearAllMocks();

    /* On capture le callback installe par NetInfo.addEventListener */
    (NetInfo.addEventListener as jest.Mock).mockImplementation(
      (cb: NetInfoCallback) => {
        registeredCallback = cb;
        return jest.fn();
      },
    );
  });

  afterEach(() => {
    networkService.stop();
  });

  it('start() installe un listener NetInfo', () => {
    networkService.start();

    expect(NetInfo.addEventListener).toHaveBeenCalledTimes(1);
    expect(registeredCallback).not.toBeNull();
  });

  it('addListener notifie les abonnes a chaque changement d\'etat', () => {
    networkService.start();

    const listener = jest.fn();
    networkService.addListener(listener);

    /* Simule une deconnexion */
    registeredCallback?.({ isConnected: false });
    expect(listener).toHaveBeenCalledWith(false);

    /* Simule une reconnexion */
    registeredCallback?.({ isConnected: true });
    expect(listener).toHaveBeenCalledWith(true);
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('ne notifie pas les abonnes si l\'etat n\'a pas change', () => {
    networkService.start();

    const listener = jest.fn();
    networkService.addListener(listener);

    /* Le service demarre online, on renvoie le meme etat : aucune notification */
    registeredCallback?.({ isConnected: true });
    expect(listener).not.toHaveBeenCalled();
  });

  it('isConnected reflete le dernier etat reçu', () => {
    networkService.start();

    expect(networkService.isConnected()).toBe(true);

    registeredCallback?.({ isConnected: false });
    expect(networkService.isConnected()).toBe(false);

    registeredCallback?.({ isConnected: true });
    expect(networkService.isConnected()).toBe(true);
  });

  it('addListener retourne une fonction de desabonnement', () => {
    networkService.start();

    const listener = jest.fn();
    const unsubscribe = networkService.addListener(listener);

    unsubscribe();
    registeredCallback?.({ isConnected: false });

    expect(listener).not.toHaveBeenCalled();
  });
});
