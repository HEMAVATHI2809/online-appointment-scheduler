import api from './api';

export const paymentService = {
  createOrder: async (amount, bookingDetails) => {
    const response = await api.post('/payments/create-order', {
      amount,
      bookingDetails,
    });
    return response.data;
  },

  verifyPayment: async (paymentData) => {
    const response = await api.post('/payments/verify', paymentData);
    return response.data;
  },
};

export default paymentService;
