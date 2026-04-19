import axios from 'axios';
import { authService } from '@core/services/auth.service';

/**
 * Instance Axios configuree pour l'application.
 * Injecte automatiquement le Bearer token dans chaque requete.
 */
export const apiClient = axios.create({
  baseURL: 'https://api.mock.boaz-study.com',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  async (config) => {
    const token = await authService.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      const refreshResult = await authService.silentRefresh();
      if (refreshResult && error.config) {
        error.config.headers.Authorization = `Bearer ${refreshResult.accessToken}`;
        return apiClient(error.config);
      }
    }
    return Promise.reject(error);
  },
);
