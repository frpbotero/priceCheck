import { api } from '../lib/apiClient';
import { Product } from '../types';

export interface ProductQuery {
  category?: string;
  search?: string;
}

function toQueryString(query?: ProductQuery): string {
  if (!query) return '';
  const params = new URLSearchParams();
  if (query.category) params.set('category', query.category);
  if (query.search) params.set('search', query.search);
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export interface StoreDeal {
  storeName: string;
  price: number;
}

export const productsService = {
  list: (query?: ProductQuery) =>
    api.get<Product[]>(`/products${toQueryString(query)}`),
  getById: (id: string) => api.get<Product>(`/products/${id}`),
  getByBarcode: (code: string) =>
    api.get<Product>(`/products/barcode/${encodeURIComponent(code)}`),
  getDeals: (id: string) =>
    api.get<StoreDeal[]>(`/products/${id}/deals`),
};
