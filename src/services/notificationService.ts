import api, { handleApiError } from './api';
import { API_CONFIG } from '@/config/constants';
import type { Notification, PaginatedResponse, PaginationParams } from '@/types';

function transformNotification(apiNotif: any): Notification {
  return {
    id: String(apiNotif.id),
    userId: String(apiNotif.user_id || ''),
    type: apiNotif.type as any,
    title: apiNotif.title || '',
    message: apiNotif.message || '',
    isRead: apiNotif.is_read || false,
    createdAt: apiNotif.sent_at || new Date().toISOString(),
  };
}

export const notificationService = {
  async getNotifications(params?: PaginationParams): Promise<PaginatedResponse<Notification>> {
    try {
      const response = await api.get(API_CONFIG.endpoints.notifications.list, { params });
      const data = Array.isArray(response.data) ? response.data : [];
      return {
        data: data.map(transformNotification),
        total: data.length,
        page: params?.page || 1,
        limit: params?.limit || 10,
        totalPages: Math.ceil(data.length / (params?.limit || 10)),
      };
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
