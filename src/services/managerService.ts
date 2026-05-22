import api, { handleApiError } from './api';
import { API_CONFIG } from '@/config/constants';
import type { Passage, PaginatedResponse, PaginationParams } from '@/types';

export const managerService = {
  async getValidations(params?: PaginationParams): Promise<PaginatedResponse<Passage>> {
    try {
      const response = await api.get('/api/v1/manager/validations', { params });
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async validatePassage(id: string, data: { action: 'approve' | 'reject'; justification: string }): Promise<Passage> {
    try {
      const response = await api.post(API_CONFIG.endpoints.manager.validation(id), data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async getDisputes(params?: PaginationParams): Promise<PaginatedResponse<Passage>> {
    try {
      const response = await api.get(API_CONFIG.endpoints.manager.disputes, { params });
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async resolveDispute(id: string, data: { resolution: string; refund?: boolean }): Promise<Passage> {
    try {
      const response = await api.post(`${API_CONFIG.endpoints.manager.disputes}/${id}/resolve`, data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async getRealtimeData(siteId?: string): Promise<Passage[]> {
    try {
      const response = await api.get(API_CONFIG.endpoints.manager.realtime, { 
        params: siteId ? { siteId } : undefined 
      });
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },
};
