export enum AppTab {
  Home = 'home',
  Lists = 'lists',
  Scan = 'scan',
  Network = 'network',
  Stats = 'stats',
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  size: string;
  category: string;
  avgPrice: number;
  currentPrice: number;
  historicalPrice: number; // For strikethrough comparison
  discountPercent?: number; // e.g., -15
  percentVsLastMonth?: string; // e.g., "+12% vs last month"
  imageUrl: string;
  sparklineType: 'up' | 'down' | 'stable' | 'slight-down';
  trend90d: number[]; // Sparkline heights or values
  bestPriceAt?: string; // e.g., "Grocerly"
  bestPrice?: number; // e.g., 7.99
  barcode?: string; // e.g., "789102030405"
}

export interface ListItem {
  id: string;
  productId?: string;
  name: string;
  size: string;
  category: string;
  avgPrice: number;
  bestPrice: number;
  checked: boolean;
  imageUrl: string;
  alternative?: {
    name: string;
    price: number;
    savings: number;
    imageUrl: string;
  };
}

export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  price: number;
  storeName: string;
  topPercent: string; // CSS top percent e.g., "25%"
  leftPercent: string; // CSS left percent e.g., "33%"
  animationDelay: string;
}

export interface CrowdsourcedDeal {
  id: string;
  storeName: string;
  productName: string;
  price: number;
  badge?: string; // e.g. "Best Deal"
  imageUrl: string;
  updatedTimeLabel: string;
}

export interface SavingsHistoryItem {
  id: string;
  name: string;
  storeName: string;
  savings: number;
}

export interface ShoppingList {
  id: string;
  name: string;
  createdAt: string;
}

export interface MonthlySavingsPoint {
  month: string;
  value: number;
  active: boolean;
}
