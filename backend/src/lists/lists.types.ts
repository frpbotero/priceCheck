export interface ListRow {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
}

export interface AlternativeJson {
  name: string;
  price: number;
  savings: number;
  imageUrl: string;
}

export interface ListItemRow {
  id: string;
  list_id: string;
  product_id: string | null;
  name: string;
  size: string;
  category: string;
  avg_price: number;
  best_price: number;
  checked: boolean;
  image_url: string;
  alternative: AlternativeJson | null;
}

/** Contrato de saída — alinhado ao `ListItem` do frontend. */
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
  alternative?: AlternativeJson;
}

export interface ShoppingList {
  id: string;
  name: string;
  createdAt: string;
}
