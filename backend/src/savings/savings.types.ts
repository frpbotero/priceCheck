export interface SavingsRow {
  id: string;
  user_id: string;
  name: string;
  store_name: string;
  savings: number;
  created_at: string;
}

export interface SavingsHistoryItem {
  id: string;
  name: string;
  storeName: string;
  savings: number;
}

export interface MonthlySavingsPoint {
  month: string;
  value: number;
  active: boolean;
}
