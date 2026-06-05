import { CrowdsourcedDeal } from './stores.types';

/**
 * RN06 — label "Updated X ago" derivado do timestamp real (updated/created_at).
 */
export function formatUpdatedLabel(
  isoTimestamp: string,
  now: Date = new Date(),
): string {
  const then = new Date(isoTimestamp).getTime();
  const diffMs = Math.max(0, now.getTime() - then);
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1) {
    return 'Updated just now';
  }
  if (diffMin < 60) {
    return `Updated ${diffMin} min${diffMin === 1 ? '' : 's'} ago`;
  }
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) {
    return `Updated ${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
  }
  const diffDays = Math.floor(diffHours / 24);
  return `Updated ${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
}

interface DealJoinRow {
  id: string;
  price: number;
  badge: string | null;
  created_at: string;
  products:
    | { name: string; image_url: string }
    | { name: string; image_url: string }[]
    | null;
  stores: { name: string } | { name: string }[] | null;
}

export function toCrowdsourcedDeal(
  row: DealJoinRow,
  now: Date = new Date(),
): CrowdsourcedDeal {
  const product = Array.isArray(row.products) ? row.products[0] : row.products;
  const store = Array.isArray(row.stores) ? row.stores[0] : row.stores;
  return {
    id: row.id,
    storeName: store?.name ?? 'Unknown',
    productName: product?.name ?? 'Unknown',
    price: row.price,
    badge: row.badge ?? undefined,
    imageUrl: product?.image_url ?? '',
    updatedTimeLabel: formatUpdatedLabel(row.created_at, now),
  };
}
