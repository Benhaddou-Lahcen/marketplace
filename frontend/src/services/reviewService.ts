import api from '../lib/api';
import { Review } from '../types';

export const reviewService = {
  createReview: async (data: {
    reservationId: string;
    rating: number;
    comment?: string;
    targetUserId?: string;
    itemId?: string;
  }) => {
    const response = await api.post<{ data: Review }>('/reviews', data);
    return response.data.data;
  },

  getItemReviews: async (itemId: string) => {
    const response = await api.get<{ data: { reviews: Review[]; avgRating: number; totalReviews: number } }>(
      `/reviews/items/${itemId}`
    );
    return response.data.data;
  },
};
