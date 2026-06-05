import {
  BadGatewayException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { CreateDealDto } from './dto/create-deal.dto';
import { toCrowdsourcedDeal } from './stores.mapper';
import { CrowdsourcedDeal, MapMarker, StoreRow } from './stores.types';

const DEAL_JOIN_SELECT =
  'id, price, badge, created_at, products(name, image_url), stores(name)';

@Injectable()
export class StoresService {
  constructor(private readonly supabase: SupabaseService) {}

  /** RN07 — leitura pública. Preço do marcador = menor deal da loja. */
  async getMapMarkers(): Promise<MapMarker[]> {
    const client = this.supabase.getAdminClient();

    const { data: stores, error: storesError } = await client
      .from('stores')
      .select('*');
    if (storesError) {
      throw new BadGatewayException('Upstream Supabase error');
    }

    const { data: deals, error: dealsError } = await client
      .from('deals')
      .select('store_id, price');
    if (dealsError) {
      throw new BadGatewayException('Upstream Supabase error');
    }

    const minPriceByStore = new Map<string, number>();
    for (const d of (deals ?? []) as Array<{
      store_id: string;
      price: number;
    }>) {
      const current = minPriceByStore.get(d.store_id);
      if (current === undefined || d.price < current) {
        minPriceByStore.set(d.store_id, d.price);
      }
    }

    return ((stores ?? []) as StoreRow[]).map((store) => ({
      id: store.id,
      lat: store.lat,
      lng: store.lng,
      price: minPriceByStore.get(store.id) ?? null,
      storeName: store.name,
    }));
  }

  /** RN07 — leitura pública dos deals colaborativos. */
  async listDeals(): Promise<CrowdsourcedDeal[]> {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('deals')
      .select(DEAL_JOIN_SELECT)
      .order('created_at', { ascending: false });
    if (error) {
      throw new BadGatewayException('Upstream Supabase error');
    }
    const now = new Date();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return ((data ?? []) as any[]).map((row) => toCrowdsourcedDeal(row, now));
  }

  /** RF06 — usuário autenticado submete um deal (crowdsourcing). */
  async createDeal(
    userId: string,
    dto: CreateDealDto,
  ): Promise<CrowdsourcedDeal> {
    await this.assertExists('products', dto.productId, 'Product not found');
    await this.assertExists('stores', dto.storeId, 'Store not found');

    const { data, error } = await this.supabase
      .getAdminClient()
      .from('deals')
      .insert({
        product_id: dto.productId,
        store_id: dto.storeId,
        price: dto.price,
        badge: dto.badge ?? null,
        created_by: userId,
      })
      .select(DEAL_JOIN_SELECT)
      .single();
    if (error || !data) {
      throw new BadGatewayException('Upstream Supabase error');
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return toCrowdsourcedDeal(data as any);
  }

  private async assertExists(
    table: 'products' | 'stores',
    id: string,
    message: string,
  ): Promise<void> {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from(table)
      .select('id')
      .eq('id', id)
      .maybeSingle();
    if (error) {
      throw new BadGatewayException('Upstream Supabase error');
    }
    if (!data) {
      throw new NotFoundException(message);
    }
  }
}
