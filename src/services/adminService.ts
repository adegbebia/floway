import api, { handleApiError } from './api';
import { API_CONFIG } from '@/config/constants';
import type { Statistics, TollSite, User, PaginatedResponse, PaginationParams } from '@/types';

export const adminService = {
  async getStatistics(): Promise<Statistics> {
    try {
      const response = await api.get(API_CONFIG.endpoints.admin.statistics);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async getSites(params?: PaginationParams): Promise<PaginatedResponse<TollSite>> {
    try {
      const response = await api.get(API_CONFIG.endpoints.admin.sites, { params });
      const data = Array.isArray(response.data) ? response.data : [];
      return {
        data: data.map((s: any) => ({
          id: String(s.id),
          name: s.name,
          location: s.address || '',
          lanes: s.lanes_count || 0,
          isActive: s.is_active ?? true,
        })),
        total: data.length,
        page: params?.page || 1,
        limit: params?.limit || 10,
        totalPages: 1,
      };
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async createSite(data: Partial<TollSite>): Promise<TollSite> {
    try {
      const response = await api.post(API_CONFIG.endpoints.admin.sites, {
        name: data.name,
        address: data.location,
        lanes_count: data.lanes,
        is_active: data.isActive
      });
      const s = response.data;
      return {
        id: String(s.id),
        name: s.name,
        location: s.address || '',
        lanes: s.lanes_count || 0,
        isActive: s.is_active ?? true,
      };
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async updateSite(id: string, data: Partial<TollSite>): Promise<TollSite> {
    try {
      const response = await api.put(`${API_CONFIG.endpoints.admin.sites}/${id}`, {
        name: data.name,
        address: data.location,
        lanes_count: data.lanes,
        is_active: data.isActive
      });
      const s = response.data;
      return {
        id: String(s.id),
        name: s.name,
        location: s.address || '',
        lanes: s.lanes_count || 0,
        isActive: s.is_active ?? true,
      };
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

  async getTariffs(params?: PaginationParams): Promise<PaginatedResponse<Tariff>> {
    try {
      const response = await api.get(API_CONFIG.endpoints.admin.tariffs, { params });
      const data = Array.isArray(response.data) ? response.data : [];
      return {
        data: data.map((t: any) => ({
          id: String(t.id),
          vehicleType: t.vehicleType,
          amount: t.amount,
          validFrom: t.validFrom,
        })),
        total: data.length,
        page: params?.page || 1,
        limit: params?.limit || 10,
        totalPages: 1,
      };
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async createTariff(data: Partial<Tariff>): Promise<Tariff> {
    try {
      const response = await api.post(API_CONFIG.endpoints.admin.tariffs, data);
      const t = response.data;
      return {
        id: String(t.id),
        vehicleType: t.vehicleType,
        amount: t.amount,
        validFrom: t.validFrom,
      };
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async updateTariff(id: string, data: Partial<Tariff>): Promise<Tariff> {
    try {
      const response = await api.put(`${API_CONFIG.endpoints.admin.tariffs}/${id}`, data);
      const t = response.data;
      return {
        id: String(t.id),
        vehicleType: t.vehicleType,
        amount: t.amount,
        validFrom: t.validFrom,
      };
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

  async getUsers(params?: PaginationParams): Promise<PaginatedResponse<User>> {
    try {
      const response = await api.get(API_CONFIG.endpoints.admin.users, { params });
      const data = Array.isArray(response.data) ? response.data : [];
      return {
        data: data.map((u: any) => ({
          id: String(u.id),
          email: u.email,
          firstName: u.first_name,
          lastName: u.last_name,
          role: u.role,
          companyName: u.company_name,
          kycStatus: 'approved',
          createdAt: u.created_at,
        })),
        total: data.length,
        page: params?.page || 1,
        limit: params?.limit || 10,
        totalPages: 1,
      };
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async createUser(data: any): Promise<User> {
    try {
      const response = await api.post(API_CONFIG.endpoints.admin.users, {
        email: data.email,
        password: data.password,
        first_name: data.firstName,
        last_name: data.lastName,
        role: data.role,
        company_name: data.companyName,
        toll_site_id: data.tollSiteId
      });
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async updateUserRole(userId: string, role: string): Promise<void> {
    try {
      await api.put(`/admin/users/${userId}/role`, { role });
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async assignSite(userId: string, siteId: string): Promise<void> {
    try {
      await api.put(`/admin/users/${userId}/assign-site`, null, { params: { site_id: siteId } });
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },
};
