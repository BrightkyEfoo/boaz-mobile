import { create } from 'zustand';
import { UserContract, DataStatus } from '@core/contracts';
import { authService } from '@core/services/auth.service';
import { permissionService } from '@core/services/permission.service';

interface AuthState {
  readonly user: UserContract | null;
  readonly status: DataStatus;
  readonly error: string | null;
  readonly isAuthenticated: boolean;

  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  restoreSession: () => Promise<void>;
  silentRefresh: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  status: 'idle',
  error: null,
  isAuthenticated: false,

  login: async (email: string, password: string) => {
    set({ status: 'loading', error: null });
    try {
      const response = await authService.login({ email, password });
      await authService.storeTokens(response);
      const user = authService.extractUser(response.accessToken);
      permissionService.setAuthorities([...user.authorities]);
      set({ user, status: 'success', isAuthenticated: true, error: null });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Erreur inconnue';
      set({ status: 'error', error: message, isAuthenticated: false });
    }
  },

  logout: async () => {
    await authService.clearTokens();
    permissionService.clearAuthorities();
    set({
      user: null,
      status: 'idle',
      isAuthenticated: false,
      error: null,
    });
  },

  restoreSession: async () => {
    set({ status: 'loading' });
    try {
      const token = await authService.getAccessToken();
      if (!token) {
        set({ status: 'idle', isAuthenticated: false });
        return;
      }

      if (authService.isTokenExpired(token)) {
        const refreshResponse = await authService.silentRefresh();
        if (!refreshResponse) {
          await authService.clearTokens();
          set({ status: 'idle', isAuthenticated: false });
          return;
        }
        const user = authService.extractUser(refreshResponse.accessToken);
        permissionService.setAuthorities([...user.authorities]);
        set({ user, status: 'success', isAuthenticated: true });
        return;
      }

      const user = authService.extractUser(token);
      permissionService.setAuthorities([...user.authorities]);
      set({ user, status: 'success', isAuthenticated: true });
    } catch {
      set({ status: 'idle', isAuthenticated: false });
    }
  },

  silentRefresh: async () => {
    try {
      const response = await authService.silentRefresh();
      if (response) {
        const user = authService.extractUser(response.accessToken);
        permissionService.setAuthorities([...user.authorities]);
        set({ user });
      }
    } catch {
      /* Le rafraichissement silencieux ne casse pas l'application */
    }
  },
}));
