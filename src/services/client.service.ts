import api from './api';
import type { Client, Order, CreateClientRequest } from '../types';

export const clientService = {
  getAllClients: async () => {
    const response = await api.get<Client[]>('/clients');
    return response.data;
  },

  getClientById: async (id: string | number) => {
    const response = await api.get<Client>(`/clients/${id}`);
    return response.data;
  },

  getClientOrders: async (id: string | number) => {
    const response = await api.get<Order[]>(`/orders/client/${id}`);
    return response.data;
  },

  createClient: async (data: CreateClientRequest) => {
    const response = await api.post<Client>('/clients', data);
    return response.data;
  },

  updateClient: async (id: string, data: Partial<CreateClientRequest>) => {
    const response = await api.put<Client>(`/clients/${id}`, data);
    return response.data;
  },

  deleteClient: async (id: string) => {
    await api.delete(`/clients/${id}`);
  },
};
