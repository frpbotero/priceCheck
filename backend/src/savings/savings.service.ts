import { BadGatewayException, Injectable } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { buildMonthlySavings, toSavingsHistoryItem } from './savings.mapper';
import {
  MonthlySavingsPoint,
  SavingsHistoryItem,
  SavingsRow,
} from './savings.types';

@Injectable()
export class SavingsService {
  constructor(private readonly supabase: SupabaseService) {}

  async getHistory(userId: string): Promise<SavingsHistoryItem[]> {
    const rows = await this.fetchRows(userId);
    return rows.map(toSavingsHistoryItem);
  }

  async getMonthly(userId: string): Promise<MonthlySavingsPoint[]> {
    const rows = await this.fetchRows(userId);
    return buildMonthlySavings(rows);
  }

  private async fetchRows(userId: string): Promise<SavingsRow[]> {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('savings_history')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) {
      throw new BadGatewayException('Upstream Supabase error');
    }
    return (data ?? []) as SavingsRow[];
  }
}
