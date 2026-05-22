import api, { handleApiError } from './api';
import { API_CONFIG } from '@/config/constants';
import type { Vehicle, PaginatedResponse, PaginationParams } from '@/types';

export const vehicleService = {
  async getVehicles(): Promise<Vehicle[]> {
    try {
      const response = await api.get(API_CONFIG.endpoints.vehicles.list);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async getVehicle(id: string): Promise<Vehicle> {
    try {
      const response = await api.get(API_CONFIG.endpoints.vehicles.update(id));
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async createVehicle(data: { licensePlate: string; vehicleType: string }): Promise<Vehicle> {
    try {
      const response = await api.post(API_CONFIG.endpoints.vehicles.create, data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async updateVehicle(id: string, data: Partial<Vehicle>): Promise<Vehicle> {
    try {
      const response = await api.put(API_CONFIG.endpoints.vehicles.update(id), data);
      return response.data;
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

  async getVehicleHistory(
    id: string,
    params?: PaginationParams
  ): Promise<PaginatedResponse<unknown>> {
    try {
      const response = await api.get(API_CONFIG.endpoints.vehicles.history(id), { params });
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },
};
