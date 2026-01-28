import api from './api';
import type { Order, CreateOrderRequest } from '../types';

export const orderService = {
  createOrder: async (payload: CreateOrderRequest) => {
    const response = await api.post<Order>('/orders', payload);
    return response.data;
  },

  getAllOrders: async () => {
    const response = await api.get<Order[]>('/orders');
    return response.data;
  },

  getOrderById: async (id: string | number) => {
    const response = await api.get<Order>(`/orders/${id}`);
    return response.data;
  },

  updateOrder: async (id: string, data: Partial<CreateOrderRequest>) => {
    const response = await api.put<Order>(`/orders/${id}`, data);
    return response.data;
  },

  deleteOrder: async (id: string) => {
    await api.delete(`/orders/${id}`);
  },

  confirmOrder: async (id: string | number) => {
    const response = await api.put<Order>(`/orders/${id}/confirm`);
    return response.data;
  },

  cancelOrder: async (id: string | number) => {
    const response = await api.put<Order>(`/orders/${id}/cancel`);
    return response.data;
  },
};
