import api from '../lib/api';
import { Reservation } from '../types';

export const reservationService = {
  createReservation: async (data: {
    itemId: string;
    startDate: string;
    endDate: string;
  }) => {
    const response = await api.post<{ data: Reservation }>('/reservations', data);
    return response.data.data;
  },

  getMyReservations: async () => {
    const response = await api.get<{ data: Reservation[] }>('/reservations/my');
    return response.data.data;
  },

  getReservationsForMyItems: async () => {
    const response = await api.get<{ data: Reservation[] }>('/reservations/my-items');
    return response.data.data;
  },

  cancelReservation: async (id: string, reason?: string) => {
    await api.post(`/reservations/${id}/cancel`, { reason });
  },
};
