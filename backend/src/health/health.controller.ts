import { Controller, Get } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';

/** RNF05 — healthcheck público. */
@Controller('health')
export class HealthController {
  constructor(private readonly supabase: SupabaseService) {}

  @Get()
  async check(): Promise<{ status: string; supabase: string }> {
    const up = await this.supabase.ping();
    return { status: 'ok', supabase: up ? 'up' : 'down' };
  }
}
