import axios from 'axios';

export const paymentService = {
  createOrder: async (amount) => {
    try {
      const response = await axios.post('http://localhost:5000/api/payments/create-order', {
        amount: amount * 100, // Convert to paise
        currency: 'INR',
      });
      return response.data;
    } catch (error) {
      console.error('Error creating order:', error);
      throw error;
    }
  },

  verifyPayment: async (paymentData) => {
    try {
      const response = await axios.post('http://localhost:5000/api/payments/verify', paymentData);
      return response.data;
    } catch (error) {
      console.error('Error verifying payment:', error);
      throw error;
    }
  },
};

export default paymentService;
