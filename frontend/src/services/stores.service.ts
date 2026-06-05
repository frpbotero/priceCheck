import { api } from '../lib/apiClient';
import { CrowdsourcedDeal, MapMarker } from '../types';

export interface CreateDealPayload {
  productId: string;
  storeId: string;
  price: number;
  badge?: string;
}

export const storesService = {
  getMapMarkers: () => api.get<MapMarker[]>('/stores/map'),
  getDeals: () => api.get<CrowdsourcedDeal[]>('/deals'),
  createDeal: (payload: CreateDealPayload) =>
    api.post<CrowdsourcedDeal>('/deals', payload),
};
