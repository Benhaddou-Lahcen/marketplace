import api from '../lib/api';
import { Category } from '../types';

export const categoryService = {
  getCategories: async () => {
    const response = await api.get<{ data: Category[] }>('/categories');
    return response.data.data;
  },
};
