import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import ws from 'ws';

/**
 * Encapsula o acesso ao Supabase (RF: acesso a dados via supabase-js).
 *
 * - getAdminClient(): usa a service role key — SOMENTE backend (RNF01/RNF02).
 *   Operações sempre filtram explicitamente por user_id (defesa em profundidade
 *   além da RLS — RN04).
 * - getClient(): client com anon key, para verificações de saúde/leitura pública.
 */
@Injectable()
export class SupabaseService implements OnModuleInit {
  private readonly logger = new Logger(SupabaseService.name);
  private adminClient: SupabaseClient;
  private anonClient: SupabaseClient;

  constructor(private readonly config: ConfigService) {}

  onModuleInit(): void {
    const url = this.config.get<string>('supabase.url', { infer: true })!;
    const anonKey = this.config.get<string>('supabase.anonKey', {
      infer: true,
    })!;
    const serviceRoleKey = this.config.get<string>('supabase.serviceRoleKey', {
      infer: true,
    })!;

    const options = {
      auth: { persistSession: false, autoRefreshToken: false },
      realtime: { transport: ws as any },
    };
    this.anonClient = createClient(url, anonKey, options);
    this.adminClient = createClient(url, serviceRoleKey, options);
    this.logger.log('Supabase clients initialized');
  }

  getAdminClient(): SupabaseClient {
    return this.adminClient;
  }

  getClient(): SupabaseClient {
    return this.anonClient;
  }

  /** Healthcheck leve: confirma conectividade com o Postgres do Supabase. */
  async ping(): Promise<boolean> {
    const { error } = await this.adminClient
      .from('products')
      .select('id', { count: 'exact', head: true });
    if (error) {
      this.logger.warn(`Supabase ping failed: ${error.message}`);
      return false;
    }
    return true;
  }
}
