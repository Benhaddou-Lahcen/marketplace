import api from '../lib/api';
import { Notification } from '../types';

export const notificationService = {
  getMyNotifications: async () => {
    const response = await api.get<{ data: { notifications: Notification[]; unreadCount: number } }>(
      '/notifications'
    );
    return response.data.data;
  },

  markAsRead: async (id: string) => {
    await api.put(`/notifications/${id}/read`);
  },

  markAllAsRead: async () => {
    await api.put('/notifications/read-all');
  },
};
