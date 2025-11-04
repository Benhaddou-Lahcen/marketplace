import api from '../lib/api';

export const stripeService = {
  createPaymentIntent: async (data: {
    itemId: string;
    startDate: string;
    endDate: string;
  }) => {
    const response = await api.post('/reservations', data);
    return response.data.data;
  },
};
