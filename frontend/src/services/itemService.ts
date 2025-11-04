import api from '../lib/api';
import { Item, PaginatedResponse } from '../types';

export const itemService = {
  getItems: async (params?: {
    page?: number;
    limit?: number;
    q?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
  }) => {
    const response = await api.get<{ data: Item[]; pagination: any }>('/items', { params });
    return response.data;
  },

  getItem: async (id: string) => {
    const response = await api.get<{ data: Item }>(`/items/${id}`);
    return response.data.data;
  },

  getMyItems: async () => {
    const response = await api.get<{ data: Item[] }>('/items/my/items');
    return response.data.data;
  },

  createItem: async (formData: FormData) => {
    const response = await api.post<{ data: Item }>('/items', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data.data;
  },

  updateItem: async (id: string, data: Partial<Item>) => {
    const response = await api.put<{ data: Item }>(`/items/${id}`, data);
    return response.data.data;
  },

  deleteItem: async (id: string) => {
    await api.delete(`/items/${id}`);
  },

  toggleStatus: async (id: string) => {
    const response = await api.patch<{ data: Item }>(`/items/${id}/toggle-status`);
    return response.data.data;
  },
};
