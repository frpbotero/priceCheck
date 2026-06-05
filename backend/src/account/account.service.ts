import { BadGatewayException, Injectable, Logger } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';

/**
 * RNF03 (LGPD) — direito de eliminação: remove os dados pessoais do usuário e a
 * própria conta no Supabase Auth. Deals contribuídos são preservados mas
 * anonimizados (created_by torna-se null no delete da conta).
 */
@Injectable()
export class AccountService {
  private readonly logger = new Logger(AccountService.name);

  constructor(private readonly supabase: SupabaseService) {}

  async deleteAccount(userId: string): Promise<void> {
    const client = this.supabase.getAdminClient();

    // Dados pessoais (list_items caem por cascade ao remover as listas).
    const savings = await client
      .from('savings_history')
      .delete()
      .eq('user_id', userId);
    if (savings.error) {
      throw new BadGatewayException('Upstream Supabase error');
    }

    const lists = await client
      .from('shopping_lists')
      .delete()
      .eq('user_id', userId);
    if (lists.error) {
      throw new BadGatewayException('Upstream Supabase error');
    }

    const { error } = await client.auth.admin.deleteUser(userId);
    if (error) {
      this.logger.warn(`Failed to delete auth user: ${error.message}`);
      throw new BadGatewayException('Upstream Supabase error');
    }
  }
}
