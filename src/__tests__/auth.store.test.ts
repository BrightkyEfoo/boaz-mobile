import { useAuthStore } from '@spaces/auth_space/store/auth.store';

/** Reinitialise le store entre chaque test */
const resetStore = () =>
  useAuthStore.setState({
    user: null,
    status: 'idle',
    error: null,
    isAuthenticated: false,
  });

describe('AuthStore', () => {
  beforeEach(() => {
    resetStore();
    jest.clearAllMocks();
  });

  describe('login', () => {
    it('transite de idle vers loading puis success avec identifiants valides (admin)', async () => {
      const { login } = useAuthStore.getState();

      expect(useAuthStore.getState().status).toBe('idle');

      const loginPromise = login('admin@test.com', 'admin123');

      expect(useAuthStore.getState().status).toBe('loading');

      await loginPromise;

      const state = useAuthStore.getState();
      expect(state.status).toBe('success');
      expect(state.isAuthenticated).toBe(true);
      expect(state.user).not.toBeNull();
      expect(state.user?.email).toBe('admin@test.com');
      expect(state.error).toBeNull();
    });

    it('transite de idle vers loading puis success avec profil limite (user)', async () => {
      const { login } = useAuthStore.getState();

      await login('user@test.com', 'user123');

      const state = useAuthStore.getState();
      expect(state.status).toBe('success');
      expect(state.isAuthenticated).toBe(true);
      expect(state.user?.email).toBe('user@test.com');
    });

    it('transite de idle vers loading puis error avec identifiants invalides', async () => {
      const { login } = useAuthStore.getState();

      const loginPromise = login('bad@test.com', 'wrong');

      expect(useAuthStore.getState().status).toBe('loading');

      await loginPromise;

      const state = useAuthStore.getState();
      expect(state.status).toBe('error');
      expect(state.isAuthenticated).toBe(false);
      expect(state.user).toBeNull();
      expect(state.error).toBe('Identifiants invalides');
    });
  });

  describe('logout', () => {
    it('reinitialise completement l\'etat apres deconnexion', async () => {
      const { login, logout } = useAuthStore.getState();

      await login('admin@test.com', 'admin123');
      expect(useAuthStore.getState().isAuthenticated).toBe(true);

      await logout();

      const state = useAuthStore.getState();
      expect(state.isAuthenticated).toBe(false);
      expect(state.user).toBeNull();
      expect(state.status).toBe('idle');
      expect(state.error).toBeNull();
    });
  });

  describe('profils avec permissions differentes', () => {
    it('le profil admin a toutes les authorities', async () => {
      const { login } = useAuthStore.getState();
      await login('admin@test.com', 'admin123');

      const state = useAuthStore.getState();
      expect(state.user?.authorities).toContain('project:create');
      expect(state.user?.authorities).toContain('project:delete');
      expect(state.user?.authorities).toContain('task:create');
      expect(state.user?.authorities).toContain('member:manage');
      expect(state.user?.authorities).toContain('dashboard:stats');
    });

    it('le profil limite a uniquement les permissions de lecture', async () => {
      const { login } = useAuthStore.getState();
      await login('user@test.com', 'user123');

      const state = useAuthStore.getState();
      expect(state.user?.authorities).toContain('project:read');
      expect(state.user?.authorities).toContain('task:read');
      expect(state.user?.authorities).not.toContain('project:create');
      expect(state.user?.authorities).not.toContain('task:create');
      expect(state.user?.authorities).not.toContain('member:manage');
    });
  });
});
