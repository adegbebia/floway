import api, { handleApiError } from './api';
import { API_CONFIG } from '@/config/constants';
import type { Passage, PaginatedResponse, PaginationParams } from '@/types';

function transformPassage(apiItem: any): Passage {
  return {
    id: String(apiItem.id),
    userId: String(apiItem.user_id || apiItem.vehicle_id || ''),
    vehicleId: String(apiItem.vehicle_id || ''),
    tollSiteId: String(apiItem.site_id || ''),
    tollSiteName: apiItem.site || 'Inconnu',
    amount: apiItem.amount || 0,
    status: mapStatus(apiItem.status),
    licensePlateImage: apiItem.image_plate || undefined,
    recognizedPlate: apiItem.plaque || apiItem.image_plate || '',
    timestamp: apiItem.datetime || apiItem.created_at || new Date().toISOString(),
  };
}

function mapStatus(status: string): 'success' | 'failed' | 'manual_validation' | 'blocked' | 'pending' {
  const statusMap: Record<string, 'success' | 'failed' | 'manual_validation' | 'blocked' | 'pending'> = {
    'reussi': 'success',
    'succes': 'success',
    'success': 'success',
    'echec': 'failed',
    'failed': 'failed',
    'echoue': 'failed',
    'pending': 'pending',
    'manual_validation': 'manual_validation',
    'blocked': 'blocked',
    'bloque': 'blocked',
  };
  return statusMap[status?.toLowerCase()] || 'pending';
}

export const managerService = {
  async getValidations(params?: PaginationParams): Promise<PaginatedResponse<Passage>> {
    try {
      const response = await api.get(API_CONFIG.endpoints.manager.validation(''), { params });
      const data = Array.isArray(response.data.data) ? response.data.data : [];
      return {
        data: data.map(transformPassage),
        total: data.length,
        page: params?.page || 1,
        limit: params?.limit || 10,
        totalPages: Math.ceil(data.length / (params?.limit || 10)),
      };
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async validatePassage(id: string, data: { action: 'approve' | 'reject'; justification: string }): Promise<Passage> {
    try {
      const response = await api.post(API_CONFIG.endpoints.manager.validation(id), {
        action: data.action,
        corrected_plate: data.justification // Using justification as corrected plate field
      });
      return transformPassage(response.data);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async getDisputes(params?: PaginationParams): Promise<PaginatedResponse<Passage>> {
    try {
      const response = await api.get(API_CONFIG.endpoints.manager.disputes, { params });
      const data = Array.isArray(response.data) ? response.data : [];
      return {
        data: data.map(transformPassage),
        total: data.length,
        page: params?.page || 1,
        limit: params?.limit || 10,
        totalPages: Math.ceil(data.length / (params?.limit || 10)),
      };
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async resolveDispute(id: string, data: { resolution: string; refund?: boolean }): Promise<Passage> {
    try {
      const response = await api.post(`${API_CONFIG.endpoints.manager.disputes}/${id}/resolve`, data);
      return transformPassage(response.data);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async getRealtimeData(siteId?: string): Promise<Passage[]> {
    try {
      const response = await api.get(API_CONFIG.endpoints.manager.statistics, { 
        params: siteId ? { siteId } : undefined 
      });
      // This is a simple stats fetch, if you need actual realtime passages, 
      // you might need a different endpoint or use getPassages
      return []; 
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },
};
