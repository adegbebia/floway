import api, { handleApiError } from './api';
import { API_CONFIG } from '@/config/constants';
import type { Statistics, Tariff, TollSite, PaginatedResponse, PaginationParams, User } from '@/types';

export const adminService = {
  async getStatistics(): Promise<Statistics> {
    try {
      const response = await api.get(API_CONFIG.endpoints.admin.statistics);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async getTariffs(params?: PaginationParams): Promise<PaginatedResponse<Tariff>> {
    try {
      const response = await api.get(API_CONFIG.endpoints.admin.tariffs, { params });
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async createTariff(data: Omit<Tariff, 'id'>): Promise<Tariff> {
    try {
      const response = await api.post(API_CONFIG.endpoints.admin.tariffs, data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async updateTariff(id: string, data: Partial<Tariff>): Promise<Tariff> {
    try {
      const response = await api.put(`${API_CONFIG.endpoints.admin.tariffs}/${id}`, data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async deleteTariff(id: string): Promise<void> {
    try {
      await api.delete(`${API_CONFIG.endpoints.admin.tariffs}/${id}`);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async getSites(params?: PaginationParams): Promise<PaginatedResponse<TollSite>> {
    try {
      const response = await api.get(API_CONFIG.endpoints.admin.sites, { params });
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async createSite(data: Omit<TollSite, 'id'>): Promise<TollSite> {
    try {
      const response = await api.post(API_CONFIG.endpoints.admin.sites, data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async updateSite(id: string, data: Partial<TollSite>): Promise<TollSite> {
    try {
      const response = await api.put(`${API_CONFIG.endpoints.admin.sites}/${id}`, data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async deleteSite(id: string): Promise<void> {
    try {
      await api.delete(`${API_CONFIG.endpoints.admin.sites}/${id}`);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async getUsers(params?: PaginationParams): Promise<PaginatedResponse<User>> {
    try {
      const response = await api.get(API_CONFIG.endpoints.admin.users, { params });
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async updateUserRole(userId: string, role: string): Promise<User> {
    try {
      const response = await api.put(`${API_CONFIG.endpoints.admin.users}/${userId}/role`, { role });
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async getLogs(params?: PaginationParams): Promise<PaginatedResponse<unknown>> {
    try {
      const response = await api.get(API_CONFIG.endpoints.admin.logs, { params });
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async exportData(format: 'csv' | 'excel' | 'pdf', type: string): Promise<Blob> {
    try {
      const response = await api.get(`${API_CONFIG.endpoints.admin.exports}/${type}`, {
        params: { format },
        responseType: 'blob',
      });
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },
};
