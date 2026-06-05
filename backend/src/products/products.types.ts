/** Linha da tabela `products` no Postgres (snake_case). */
export interface ProductRow {
  id: string;
  name: string;
  brand: string;
  size: string;
  category: string;
  current_price: number;
  avg_price: number;
  historical_price: number;
  image_url: string;
  barcode: string | null;
  sparkline_type: 'up' | 'down' | 'stable' | 'slight-down';
  created_at: string;
}

/** Preço observado de um produto numa loja (tabela `deals`). */
export interface DealWithStore {
  price: number;
  store_name: string;
}

/** Contrato de saída da API — alinhado ao `Product` do frontend (camelCase). */
export interface Product {
  id: string;
  name: string;
  brand: string;
  size: string;
  category: string;
  avgPrice: number;
  currentPrice: number;
  historicalPrice: number;
  percentVsLastMonth?: string;
  imageUrl: string;
  sparklineType: 'up' | 'down' | 'stable' | 'slight-down';
  trend90d: number[];
  bestPriceAt?: string;
  bestPrice?: number;
  barcode?: string;
}
