export interface StoreRow {
  id: string;
  name: string;
  lat: number;
  lng: number;
  created_at: string;
}

export interface DealRow {
  id: string;
  product_id: string;
  store_id: string;
  price: number;
  badge: string | null;
  created_by: string;
  created_at: string;
}

export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  price: number | null;
  storeName: string;
}

export interface CrowdsourcedDeal {
  id: string;
  storeName: string;
  productName: string;
  price: number;
  badge?: string;
  imageUrl: string;
  updatedTimeLabel: string;
}
