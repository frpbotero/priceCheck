import {
  MonthlySavingsPoint,
  SavingsHistoryItem,
  SavingsRow,
} from './savings.types';

const MONTH_LABELS = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
];

export function toSavingsHistoryItem(row: SavingsRow): SavingsHistoryItem {
  return {
    id: row.id,
    name: row.name,
    storeName: row.store_name,
    savings: row.savings,
  };
}

/**
 * RF07 — agrega economia por mês civil. Retorna os últimos `months` meses
 * (terminando no mês de `now`), com a soma de economia por mês. O mês atual é
 * marcado como `active` (alimenta o StatsTab).
 */
export function buildMonthlySavings(
  rows: SavingsRow[],
  now: Date = new Date(),
  months = 5,
): MonthlySavingsPoint[] {
  const sumByKey = new Map<string, number>();
  for (const row of rows) {
    const d = new Date(row.created_at);
    const key = `${d.getUTCFullYear()}-${d.getUTCMonth()}`;
    sumByKey.set(key, (sumByKey.get(key) ?? 0) + (row.savings ?? 0));
  }

  const result: MonthlySavingsPoint[] = [];
  const baseYear = now.getUTCFullYear();
  const baseMonth = now.getUTCMonth();
  for (let offset = months - 1; offset >= 0; offset--) {
    const date = new Date(Date.UTC(baseYear, baseMonth - offset, 1));
    const key = `${date.getUTCFullYear()}-${date.getUTCMonth()}`;
    result.push({
      month: MONTH_LABELS[date.getUTCMonth()],
      value: Number((sumByKey.get(key) ?? 0).toFixed(2)),
      active: offset === 0,
    });
  }
  return result;
}
