import api, { handleApiError } from './api';
import { API_CONFIG } from '@/config/constants';
import type { Passage, PaginatedResponse, PaginationParams } from '@/types';

export const passageService = {
  async getPassages(params?: PaginationParams & { status?: string; siteId?: string; startDate?: string; endDate?: string }): Promise<PaginatedResponse<Passage>> {
    try {
      const response = await api.get(API_CONFIG.endpoints.passages.list, { params });
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async getPassage(id: string): Promise<Passage> {
    try {
      const response = await api.get(API_CONFIG.endpoints.passages.detail(id));
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async getRealtimePassages(siteId?: string): Promise<Passage[]> {
    try {
      const response = await api.get(API_CONFIG.endpoints.passages.realtime, { 
        params: siteId ? { siteId } : undefined 
      });
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },
};
