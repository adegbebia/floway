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
    recognizedPlate: apiItem.plaque || '',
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

export const passageService = {
  async getPassages(params?: PaginationParams & { status?: string; siteId?: string; startDate?: string; endDate?: string }): Promise<PaginatedResponse<Passage>> {
    try {
      const response = await api.get(API_CONFIG.endpoints.passages.list, { params });
      const data = Array.isArray(response.data) ? response.data : [];
      const mapped = data.map(transformPassage);
      return {
        data: mapped,
        total: mapped.length,
        page: params?.page || 1,
        limit: params?.limit || 10,
        totalPages: Math.ceil(mapped.length / (params?.limit || 10)),
      };
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async getPassage(id: string): Promise<Passage> {
    try {
      const response = await api.get(API_CONFIG.endpoints.passages.detail(id));
      return transformPassage(response.data);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async getRealtimePassages(siteId?: string): Promise<Passage[]> {
    try {
      const response = await api.get(API_CONFIG.endpoints.passages.list, { 
        params: siteId ? { siteId } : undefined 
      });
      const data = Array.isArray(response.data) ? response.data : [];
      return data.map(transformPassage);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },
};
