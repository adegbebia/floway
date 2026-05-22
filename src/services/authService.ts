import api, { handleApiError } from './api';
import { API_CONFIG, TOKEN_KEYS } from '@/config/constants';
import type { AuthTokens, LoginRequest, RegisterRequest, User } from '@/types';

function transformUser(apiUser: any): User {
  return {
    id: String(apiUser.id),
    email: apiUser.email,
    firstName: apiUser.first_name || '',
    lastName: apiUser.last_name || '',
    role: apiUser.role || 'user',
    companyName: apiUser.company_name || undefined,
    kycStatus: apiUser.kyc_status || 'approved',
    createdAt: apiUser.created_at || new Date().toISOString(),
  };
}

export const authService = {
  async login(credentials: LoginRequest): Promise<AuthTokens & { user: User }> {
    try {
      const response = await api.post(API_CONFIG.endpoints.auth.login, credentials);
      const { token, user: apiUser } = response.data;
      localStorage.setItem(TOKEN_KEYS.accessToken, token);
      return {
        accessToken: token,
        refreshToken: token,
        user: transformUser(apiUser),
      };
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async register(data: RegisterRequest): Promise<AuthTokens & { user: User }> {
    try {
      const payload: Record<string, any> = {
        email: data.email,
        password: data.password,
        first_name: data.firstName,
        last_name: data.lastName,
        role: data.role,
      };
      if (data.companyName) {
        payload.company_name = data.companyName;
      }
      const response = await api.post(API_CONFIG.endpoints.auth.register, payload);
      const { token, user: apiUser } = response.data;
      if (token) {
        localStorage.setItem(TOKEN_KEYS.accessToken, token);
      }
      return {
        accessToken: token || '',
        refreshToken: token || '',
        user: transformUser(apiUser),
      };
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async logout(): Promise<void> {
    localStorage.removeItem(TOKEN_KEYS.accessToken);
    localStorage.removeItem(TOKEN_KEYS.refreshToken);
  },

  async refreshToken(): Promise<AuthTokens> {
    const token = localStorage.getItem(TOKEN_KEYS.accessToken);
    if (!token) throw new Error('No token');
    return { accessToken: token, refreshToken: token };
  },

  async getProfile(): Promise<User> {
    try {
      const response = await api.get(API_CONFIG.endpoints.auth.profile);
      return transformUser(response.data);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async updateProfile(data: Partial<User>): Promise<User> {
    try {
      const payload: Record<string, any> = {};
      if (data.firstName !== undefined) payload.first_name = data.firstName;
      if (data.lastName !== undefined) payload.last_name = data.lastName;
      if (data.email !== undefined) payload.email = data.email;
      if (data.companyName !== undefined) payload.company_name = data.companyName;
      const response = await api.put(API_CONFIG.endpoints.auth.profile, payload);
      return transformUser(response.data);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem(TOKEN_KEYS.accessToken);
  },
};
