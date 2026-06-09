import {
  BadGatewayException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { toProduct } from './products.mapper';
import { DealWithStore, Product, ProductRow } from './products.types';
import { ListProductsQueryDto } from './dto/list-products-query.dto';

@Injectable()
export class ProductsService {
  constructor(private readonly supabase: SupabaseService) {}

  async findAll(query: ListProductsQueryDto): Promise<Product[]> {
    const client = this.supabase.getAdminClient();
    let builder = client.from('products').select('*');
    if (query.category) {
      builder = builder.eq('category', query.category);
    }
    if (query.search) {
      const raw = query.search;
      const stripped = raw
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .normalize('NFC');
      if (stripped === raw) {
        builder = builder.ilike('name', `%${raw}%`);
      } else {
        builder = builder.or(
          `name.ilike.%${raw}%,name.ilike.%${stripped}%`,
        );
      }
    }
    const { data, error } = await builder.order('name');
    if (error) {
      throw new BadGatewayException('Upstream Supabase error');
    }
    return this.assemble((data ?? []) as ProductRow[]);
  }

  async findOne(id: string): Promise<Product> {
    const row = await this.fetchRow('id', id);
    const [product] = await this.assemble([row]);
    return product;
  }

  async findByBarcode(code: string): Promise<Product> {
    const row = await this.fetchRow('barcode', code);
    const [product] = await this.assemble([row]);
    return product;
  }

  async findDeals(id: string): Promise<{ storeName: string; price: number }[]> {
    const client = this.supabase.getAdminClient();
    const { data, error } = await client
      .from('deals')
      .select('price, stores(name)')
      .eq('product_id', id)
      .order('price', { ascending: true })
      .limit(10);
    if (error) throw new BadGatewayException('Upstream Supabase error');
    return (data ?? []).map((d: any) => ({
      storeName: (Array.isArray(d.stores) ? d.stores[0] : d.stores)?.name ?? 'Desconhecida',
      price: d.price,
    }));
  }

  private async fetchRow(
    column: 'id' | 'barcode',
    value: string,
  ): Promise<ProductRow> {
    const client = this.supabase.getAdminClient();
    const { data, error } = await client
      .from('products')
      .select('*')
      .eq(column, value)
      .maybeSingle();
    if (error) {
      throw new BadGatewayException('Upstream Supabase error');
    }
    if (!data) {
      throw new NotFoundException('Product not found');
    }
    return data as ProductRow;
  }

  /** Batch-fetch trend (price history) e deals para evitar N+1 e montar Product. */
  private async assemble(rows: ProductRow[]): Promise<Product[]> {
    if (rows.length === 0) {
      return [];
    }
    const ids = rows.map((r) => r.id);
    const client = this.supabase.getAdminClient();

    const { data: history, error: historyError } = await client
      .from('product_price_history')
      .select('product_id, price, captured_at')
      .in('product_id', ids)
      .order('captured_at', { ascending: true });
    if (historyError) {
      throw new BadGatewayException('Upstream Supabase error');
    }

    const { data: deals, error: dealsError } = await client
      .from('deals')
      .select('product_id, price, stores(name)')
      .in('product_id', ids);
    if (dealsError) {
      throw new BadGatewayException('Upstream Supabase error');
    }

    const trendByProduct = new Map<string, number[]>();
    for (const h of (history ?? []) as Array<{
      product_id: string;
      price: number;
    }>) {
      const list = trendByProduct.get(h.product_id) ?? [];
      list.push(h.price);
      trendByProduct.set(h.product_id, list);
    }

    const dealsByProduct = new Map<string, DealWithStore[]>();
    for (const d of (deals ?? []) as Array<{
      product_id: string;
      price: number;
      stores: { name: string } | { name: string }[] | null;
    }>) {
      const store = Array.isArray(d.stores) ? d.stores[0] : d.stores;
      const list = dealsByProduct.get(d.product_id) ?? [];
      list.push({ price: d.price, store_name: store?.name ?? 'Unknown' });
      dealsByProduct.set(d.product_id, list);
    }

    return rows.map((row) =>
      toProduct(
        row,
        trendByProduct.get(row.id) ?? [],
        dealsByProduct.get(row.id) ?? [],
      ),
    );
  }
}
