import api, { handleApiError } from './api';
import { API_CONFIG } from '@/config/constants';
import type { Vehicle, PaginatedResponse, PaginationParams } from '@/types';

function transformVehicle(apiVehicle: any): Vehicle {
  return {
    id: String(apiVehicle.id),
    licensePlate: apiVehicle.plate || '',
    vehicleType: mapType(apiVehicle.type_id || apiVehicle.brand || 'car'),
    userId: String(apiVehicle.user_id || ''),
    createdAt: apiVehicle.created_at || new Date().toISOString(),
    updatedAt: apiVehicle.updated_at || new Date().toISOString(),
  };
}

function mapType(typeIdOrBrand: number | string): 'car' | 'truck' | 'motorcycle' | 'bus' {
  const typeMap: Record<string, 'car' | 'truck' | 'motorcycle' | 'bus'> = {
    '1': 'car', '2': 'truck', '3': 'motorcycle', '4': 'bus',
    'car': 'car', 'truck': 'truck', 'motorcycle': 'motorcycle', 'bus': 'bus',
  };
  return typeMap[String(typeIdOrBrand)] || 'car';
}

export const vehicleService = {
  async getVehicles(): Promise<Vehicle[]> {
    try {
      const response = await api.get(API_CONFIG.endpoints.vehicles.list);
      const data = Array.isArray(response.data) ? response.data : [];
      return data.map(transformVehicle);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async getVehicle(id: string): Promise<Vehicle> {
    try {
      const response = await api.get(API_CONFIG.endpoints.vehicles.update(id));
      return transformVehicle(response.data);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async createVehicle(data: { licensePlate: string; vehicleType: string }): Promise<Vehicle> {
    try {
      const response = await api.post(API_CONFIG.endpoints.vehicles.create, {
        plate: data.licensePlate,
        brand: data.vehicleType,
        model: data.vehicleType,
      });
      return transformVehicle(response.data);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async updateVehicle(id: string, data: Partial<Vehicle>): Promise<Vehicle> {
    try {
      const payload: Record<string, any> = {};
      if (data.licensePlate) payload.plate = data.licensePlate;
      if (data.vehicleType) { payload.brand = data.vehicleType; payload.model = data.vehicleType; }
      const response = await api.put(API_CONFIG.endpoints.vehicles.update(id), payload);
      return transformVehicle(response.data);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async deleteVehicle(id: string): Promise<void> {
    try {
      await api.delete(API_CONFIG.endpoints.vehicles.delete(id));
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async getVehicleHistory(id: string, params?: PaginationParams): Promise<PaginatedResponse<unknown>> {
    try {
      const response = await api.get(API_CONFIG.endpoints.vehicles.history(id), { params });
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },
};
