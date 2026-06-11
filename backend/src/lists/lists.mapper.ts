import {
  AlternativeJson,
  ListItem,
  ListItemRow,
  ListRow,
  ShoppingList,
} from './lists.types';

export function toListItem(row: ListItemRow): ListItem {
  return {
    id: row.id,
    productId: row.product_id ?? undefined,
    name: row.name,
    size: row.size,
    category: row.category,
    avgPrice: row.avg_price,
    bestPrice: row.best_price,
    checked: row.checked,
    imageUrl: row.image_url,
    alternative: row.alternative ?? undefined,
  };
}

export function toShoppingList(row: ListRow): ShoppingList {
  return { id: row.id, name: row.name, createdAt: row.created_at };
}

/**
 * RN08 — economia de um item = avgPrice - bestPrice, com piso 0.
 */
export function computeSavings(avgPrice: number, bestPrice: number): number {
  return Math.max(0, Number((avgPrice - bestPrice).toFixed(2)));
}

/**
 * RN02 — ao trocar por alternativa, o item assume name/price da alternativa,
 * avgPrice é recalculado e a `alternative` é removida. Preserva o comportamento
 * do frontend (App.tsx:34): novo avgPrice = preço da alternativa + 1.2.
 */
export function buildSwapPatch(
  alternative: AlternativeJson,
): Pick<ListItemRow, 'name' | 'best_price' | 'avg_price' | 'alternative'> {
  return {
    name: alternative.name,
    best_price: alternative.price,
    avg_price: Number((alternative.price + 1.2).toFixed(2)),
    alternative: null,
  };
}
