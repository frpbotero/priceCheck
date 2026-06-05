import { DealWithStore, Product, ProductRow } from './products.types';

/**
 * RN03 — variação derivada de currentPrice vs historicalPrice (mês anterior).
 * Calculada no backend, nunca enviada pelo cliente.
 */
export function computePercentVsLastMonth(
  current: number,
  historical: number,
): string {
  if (!historical || historical <= 0 || current === historical) {
    return 'Stable';
  }
  const pct = ((current - historical) / historical) * 100;
  const rounded = Math.round(pct);
  if (rounded === 0) {
    return 'Stable';
  }
  return `${rounded > 0 ? '+' : ''}${rounded}%`;
}

/**
 * RN01 — bestPrice = menor preço válido entre os deals; bestPriceAt = loja
 * correspondente. Sem deals válidos, retorna vazio.
 */
export function pickBestPrice(deals: DealWithStore[]): {
  bestPrice?: number;
  bestPriceAt?: string;
} {
  const valid = deals.filter((d) => typeof d.price === 'number' && d.price > 0);
  if (valid.length === 0) {
    return {};
  }
  const best = valid.reduce((min, d) => (d.price < min.price ? d : min));
  return { bestPrice: best.price, bestPriceAt: best.store_name };
}

/**
 * Monta o contrato `Product` a partir da linha do banco, histórico de preços
 * (trend90d) e deals (best price).
 */
export function toProduct(
  row: ProductRow,
  trend90d: number[],
  deals: DealWithStore[],
): Product {
  const { bestPrice, bestPriceAt } = pickBestPrice(deals);
  return {
    id: row.id,
    name: row.name,
    brand: row.brand,
    size: row.size,
    category: row.category,
    avgPrice: row.avg_price,
    currentPrice: row.current_price,
    historicalPrice: row.historical_price,
    percentVsLastMonth: computePercentVsLastMonth(
      row.current_price,
      row.historical_price,
    ),
    imageUrl: row.image_url,
    sparklineType: row.sparkline_type,
    trend90d,
    bestPrice,
    bestPriceAt,
    barcode: row.barcode ?? undefined,
  };
}
