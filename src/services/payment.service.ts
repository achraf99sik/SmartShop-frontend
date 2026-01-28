import api from './api';
import type { Payment, CreatePaymentRequest } from '../types';

export const paymentService = {
  getAllPayments: async () => {
    const response = await api.get<Payment[]>('/payments');
    return response.data;
  },

  getPaymentById: async (id: string) => {
    const response = await api.get<Payment>(`/payments/${id}`);
    return response.data;
  },

  getPaymentsByOrder: async (orderId: string | number) => {
    const response = await api.get<Payment[]>(`/payments/${orderId}`);
    return response.data;
  },

  createPayment: async (orderId: string, data: CreatePaymentRequest) => {
    const response = await api.post<Payment>(`/payments/${orderId}`, data);
    return response.data;
  },

  updatePaymentStatus: async (paymentId: string | number, status: string) => {
      const response = await api.put(`/payments/${paymentId}/status`, { status });
      return response.data;
  },

  deletePayment: async (id: string) => {
    await api.delete(`/payments/${id}`);
  }
};
