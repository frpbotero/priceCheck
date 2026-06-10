import { CrowdsourcedDeal, MapMarker } from '../types';
import { getMockMapMarkers, getMockCrowdsourcedDeals } from '../data/mockProducts';

export interface CreateDealPayload {
  productId: string;
  storeId: string;
  price: number;
  badge?: string;
}

export const storesService = {
  getMapMarkers: (): Promise<MapMarker[]> =>
    Promise.resolve(getMockMapMarkers()),

  getDeals: (): Promise<CrowdsourcedDeal[]> =>
    Promise.resolve(getMockCrowdsourcedDeals()),

  createDeal: (_payload: CreateDealPayload): Promise<CrowdsourcedDeal> =>
    Promise.reject(new Error('Envio de ofertas desativado no modo demonstração.')),
};
