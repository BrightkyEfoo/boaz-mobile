import * as SecureStore from 'expo-secure-store';
import {
  LoginRequest,
  AuthTokenResponse,
  JwtPayload,
  UserContract,
} from '@core/contracts';
import { permissionService } from './permission.service';

const SECURE_KEY_ACCESS_TOKEN = 'boaz_access_token';
const SECURE_KEY_REFRESH_TOKEN = 'boaz_refresh_token';

/**
 * Service d'authentification.
 * Gere le stockage securise des tokens JWT,
 * la connexion/deconnexion, et le rafraichissement silencieux.
 */
class AuthService {
  /** Decode un JWT sans verification de signature (mock) */
  decodeToken(token: string): JwtPayload {
    const payloadSegment = token.split('.')[1];
    const decoded = JSON.parse(atob(payloadSegment));
    return decoded as JwtPayload;
  }

  /** Genere un faux JWT a partir des donnees utilisateur */
  private generateMockJwt(
    payload: Omit<JwtPayload, 'iat' | 'exp'>,
  ): string {
    const now = Math.floor(Date.now() / 1000);
    const fullPayload: JwtPayload = {
      ...payload,
      iat: now,
      exp: now + 3600,
    };
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const body = btoa(JSON.stringify(fullPayload));
    const signature = btoa('mock-signature');
    return `${header}.${body}.${signature}`;
  }

  /** Simule l'appel POST /auth/token */
  async login(request: LoginRequest): Promise<AuthTokenResponse> {
    await new Promise((resolve) => setTimeout(resolve, 800));

    if (request.email === 'admin@test.com' && request.password === 'admin123') {
      const accessToken = this.generateMockJwt({
        sub: 'usr_admin_001',
        preferred_username: 'admin.boaz',
        email: 'admin@test.com',
        authorities: [
          'project:create',
          'project:read',
          'project:update',
          'project:delete',
          'task:create',
          'task:read',
          'task:update',
          'task:delete',
          'member:read',
          'member:manage',
          'dashboard:read',
          'dashboard:stats',
        ],
        roles: ['MANAGER'],
      });
      return {
        accessToken,
        refreshToken: 'mock-refresh-admin',
        expiresIn: 3600,
      };
    }

    if (request.email === 'user@test.com' && request.password === 'user123') {
      const accessToken = this.generateMockJwt({
        sub: 'usr_user_001',
        preferred_username: 'utilisateur.standard',
        email: 'user@test.com',
        authorities: [
          /* Profil limite : lecture seule sur projets et taches,
             pas d'acces a l'espace equipe ni aux statistiques avancees */
          'project:read',
          'task:read',
          'dashboard:read',
        ],
        roles: ['USER'],
      });
      return {
        accessToken,
        refreshToken: 'mock-refresh-user',
        expiresIn: 3600,
      };
    }

    throw new Error('Identifiants invalides');
  }

  /** Stocke les tokens de maniere securisee */
  async storeTokens(response: AuthTokenResponse): Promise<void> {
    await SecureStore.setItemAsync(
      SECURE_KEY_ACCESS_TOKEN,
      response.accessToken,
    );
    await SecureStore.setItemAsync(
      SECURE_KEY_REFRESH_TOKEN,
      response.refreshToken,
    );
  }

  /** Recupere le token d'acces depuis le stockage securise */
  async getAccessToken(): Promise<string | null> {
    return SecureStore.getItemAsync(SECURE_KEY_ACCESS_TOKEN);
  }

  /** Supprime tous les tokens (deconnexion) */
  async clearTokens(): Promise<void> {
    await SecureStore.deleteItemAsync(SECURE_KEY_ACCESS_TOKEN);
    await SecureStore.deleteItemAsync(SECURE_KEY_REFRESH_TOKEN);
    permissionService.clearAuthorities();
  }

  /** Extrait les informations utilisateur depuis le JWT */
  extractUser(token: string): UserContract {
    const payload = this.decodeToken(token);
    const nameParts = payload.preferred_username.split('.');
    return {
      id: payload.sub,
      username: payload.preferred_username,
      email: payload.email,
      firstName: nameParts[0] ?? '',
      lastName: nameParts[1] ?? '',
      avatarUrl: null,
      authorities: [...payload.authorities],
      roles: [...payload.roles],
    };
  }

  /** Simule un rafraichissement silencieux du token */
  async silentRefresh(): Promise<AuthTokenResponse | null> {
    const refreshToken = await SecureStore.getItemAsync(
      SECURE_KEY_REFRESH_TOKEN,
    );
    if (!refreshToken) return null;

    await new Promise((resolve) => setTimeout(resolve, 300));

    const currentToken = await this.getAccessToken();
    if (!currentToken) return null;

    const currentPayload = this.decodeToken(currentToken);
    const newAccessToken = this.generateMockJwt({
      sub: currentPayload.sub,
      preferred_username: currentPayload.preferred_username,
      email: currentPayload.email,
      authorities: [...currentPayload.authorities],
      roles: [...currentPayload.roles],
    });

    const response: AuthTokenResponse = {
      accessToken: newAccessToken,
      refreshToken,
      expiresIn: 3600,
    };

    await this.storeTokens(response);
    return response;
  }

  /** Verifie si le token est expire */
  isTokenExpired(token: string): boolean {
    const payload = this.decodeToken(token);
    const now = Math.floor(Date.now() / 1000);
    return payload.exp < now;
  }

  /** Injecte le Bearer token dans un objet Headers */
  async getAuthHeaders(): Promise<Record<string, string>> {
    const token = await this.getAccessToken();
    if (!token) return {};
    return { Authorization: `Bearer ${token}` };
  }
}

export const authService = new AuthService();
