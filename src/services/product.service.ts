import api from './api';
import type { Product, CreateProductRequest } from '../types';

export const productService = {
  getAllProducts: async () => {
    const response = await api.get<Product[]>('/products');
    return response.data;
  },

  createProduct: async (data: CreateProductRequest) => {
    const response = await api.post<Product>('/products', data);
    return response.data;
  },

  updateProduct: async (id: string, data: Partial<CreateProductRequest>) => {
    const response = await api.put<Product>(`/products/${id}`, data);
    return response.data;
  },

  deleteProduct: async (id: string) => {
    await api.delete(`/products/${id}`);
  },
};
