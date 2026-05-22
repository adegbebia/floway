import api, { handleApiError } from './api';
import { API_CONFIG, TOKEN_KEYS } from '@/config/constants';
import type { AuthTokens, LoginRequest, RegisterRequest, User } from '@/types';

export const authService = {
  async login(credentials: LoginRequest): Promise<AuthTokens & { user: User }> {
    try {
      const response = await api.post(API_CONFIG.endpoints.auth.login, credentials);
      const { access_token, refresh_token, user } = response.data;
      localStorage.setItem(TOKEN_KEYS.accessToken, access_token);
      localStorage.setItem(TOKEN_KEYS.refreshToken, refresh_token);
      return { accessToken: access_token, refreshToken: refresh_token, user };
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async register(data: RegisterRequest): Promise<AuthTokens & { user: User }> {
    try {
      const response = await api.post(API_CONFIG.endpoints.auth.register, data);
      const { access_token, refresh_token, user } = response.data;
      localStorage.setItem(TOKEN_KEYS.accessToken, access_token);
      localStorage.setItem(TOKEN_KEYS.refreshToken, refresh_token);
      return { accessToken: access_token, refreshToken: refresh_token, user };
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async logout(): Promise<void> {
    try {
      await api.post(API_CONFIG.endpoints.auth.logout);
    } finally {
      localStorage.removeItem(TOKEN_KEYS.accessToken);
      localStorage.removeItem(TOKEN_KEYS.refreshToken);
    }
  },

  async refreshToken(): Promise<AuthTokens> {
    try {
      const refreshToken = localStorage.getItem(TOKEN_KEYS.refreshToken);
      if (!refreshToken) {
        throw new Error('No refresh token');
      }
      const response = await api.post(API_CONFIG.endpoints.auth.refresh, { refreshToken });
      const { access_token, refresh_token } = response.data;
      localStorage.setItem(TOKEN_KEYS.accessToken, access_token);
      localStorage.setItem(TOKEN_KEYS.refreshToken, refresh_token);
      return { accessToken: access_token, refreshToken: refresh_token };
    } catch (error) {
      localStorage.removeItem(TOKEN_KEYS.accessToken);
      localStorage.removeItem(TOKEN_KEYS.refreshToken);
      throw new Error(handleApiError(error));
    }
  },

  async getProfile(): Promise<User> {
    try {
      const response = await api.get(API_CONFIG.endpoints.auth.profile);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async updateProfile(data: Partial<User>): Promise<User> {
    try {
      const response = await api.put(API_CONFIG.endpoints.auth.profile, data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem(TOKEN_KEYS.accessToken);
  },
};
