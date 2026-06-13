import { Injectable, Logger } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';

@Injectable()
export class EventsService {
  private readonly logger = new Logger(EventsService.name);

  constructor(private readonly supabase: SupabaseService) {}

  async recordFeatureInterest(eventName: string): Promise<void> {
    this.logger.log(`Feature interest: ${eventName}`);

    const { error } = await this.supabase
      .getAdminClient()
      .from('feature_interest_events')
      .insert({ event_name: eventName });

    if (error) {
      this.logger.warn(`Could not persist event "${eventName}": ${error.message}`);
    }
  }
}
