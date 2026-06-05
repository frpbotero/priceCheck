import { api } from '../lib/apiClient';
import { MonthlySavingsPoint, SavingsHistoryItem } from '../types';

export const savingsService = {
  getHistory: () => api.get<SavingsHistoryItem[]>('/savings/history'),
  getMonthly: () => api.get<MonthlySavingsPoint[]>('/savings/monthly'),
};
