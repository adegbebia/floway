import api, { handleApiError } from './api';
import { API_CONFIG } from '@/config/constants';
import type { Notification, PaginatedResponse, PaginationParams } from '@/types';

export const notificationService = {
  async getNotifications(params?: PaginationParams): Promise<PaginatedResponse<Notification>> {
    try {
      const response = await api.get(API_CONFIG.endpoints.notifications.list, { params });
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async markAsRead(id: string): Promise<void> {
    try {
      await api.put(API_CONFIG.endpoints.notifications.markRead(id));
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async markAllAsRead(): Promise<void> {
    try {
      await api.put(API_CONFIG.endpoints.notifications.markAllRead);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },
};
