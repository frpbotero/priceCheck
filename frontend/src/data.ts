import { MapMarker, CrowdsourcedDeal, MonthlySavingsPoint } from './types';

// ---------------------------------------------------------------------------
// Map screen — static pins (positions only; prices come from API in production)
// ---------------------------------------------------------------------------
export const INITIAL_MAP_MARKERS: MapMarker[] = [
  {
    id: 'marker_1',
    lat: -3.1190,
    lng: -60.0217,
    price: 4.99,
    storeName: 'DB Cidade Nova',
    topPercent: '25%',
    leftPercent: '33%',
    animationDelay: '0s',
  },
  {
    id: 'marker_2',
    lat: -3.1031,
    lng: -60.0163,
    price: 5.25,
    storeName: 'Nova Era Flores',
    topPercent: '50%',
    leftPercent: '66%',
    animationDelay: '0.5s',
  },
  {
    id: 'marker_3',
    lat: -3.1350,
    lng: -60.0280,
    price: 4.85,
    storeName: 'Atacadão',
    topPercent: '71%',
    leftPercent: '58%',
    animationDelay: '1.2s',
  },
];

export const CROWDSOURCED_DEALS: CrowdsourcedDeal[] = [
  {
    id: 'deal_1',
    storeName: 'DB Cidade Nova',
    productName: 'Arroz 5kg • Marca Própria',
    price: 18.99,
    badge: 'Melhor Oferta',
    imageUrl: '',
    updatedTimeLabel: 'Via SEFAZ-AM',
  },
  {
    id: 'deal_2',
    storeName: 'Nova Era Flores',
    productName: 'Feijão Carioca 1kg',
    price: 7.49,
    imageUrl: '',
    updatedTimeLabel: 'Via SEFAZ-AM',
  },
  {
    id: 'deal_3',
    storeName: 'Atacadão',
    productName: 'Óleo de Soja 900ml',
    price: 5.29,
    imageUrl: '',
    updatedTimeLabel: 'Via SEFAZ-AM',
  },
];

// ---------------------------------------------------------------------------
// Stats screen — chart placeholder (populated from savings_history in production)
// ---------------------------------------------------------------------------
export const MONTHLY_SAVINGS_CHART: MonthlySavingsPoint[] = [
  { month: 'FEV', value: 40, active: false },
  { month: 'MAR', value: 65, active: false },
  { month: 'ABR', value: 55, active: false },
  { month: 'MAI', value: 85, active: false },
  { month: 'JUN', value: 100, active: true },
];
