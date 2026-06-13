import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import configuration from './config/configuration';
import { validateEnv } from './config/env.validation';
import { SupabaseModule } from './supabase/supabase.module';
import { ProductsModule } from './products/products.module';
import { ListsModule } from './lists/lists.module';
import { StoresModule } from './stores/stores.module';
import { SavingsModule } from './savings/savings.module';
import { AccountModule } from './account/account.module';
import { HealthModule } from './health/health.module';
import { EventsModule } from './events/events.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validate: validateEnv,
    }),
    SupabaseModule,
    ProductsModule,
    ListsModule,
    StoresModule,
    SavingsModule,
    AccountModule,
    HealthModule,
    EventsModule,
  ],
})
export class AppModule {}
