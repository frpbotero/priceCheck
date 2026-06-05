import {
  BadGatewayException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { CreateListDto } from './dto/create-list.dto';
import { AddListItemDto } from './dto/add-list-item.dto';
import { UpdateListItemDto } from './dto/update-list-item.dto';
import { buildSwapPatch, toListItem, toShoppingList } from './lists.mapper';
import { ListItem, ListItemRow, ListRow, ShoppingList } from './lists.types';

/** Markup aplicado ao preço para estimar avgPrice de um item novo (frontend: +15%). */
const AVG_PRICE_MARKUP = 1.15;

@Injectable()
export class ListsService {
  constructor(private readonly supabase: SupabaseService) {}

  async findAll(userId: string): Promise<ShoppingList[]> {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('shopping_lists')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) {
      throw new BadGatewayException('Upstream Supabase error');
    }
    return ((data ?? []) as ListRow[]).map(toShoppingList);
  }

  async create(userId: string, dto: CreateListDto): Promise<ShoppingList> {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('shopping_lists')
      .insert({ user_id: userId, name: dto.name })
      .select('*')
      .single();
    if (error || !data) {
      throw new BadGatewayException('Upstream Supabase error');
    }
    return toShoppingList(data as ListRow);
  }

  async remove(userId: string, listId: string): Promise<void> {
    await this.assertListOwnership(userId, listId);
    const { error } = await this.supabase
      .getAdminClient()
      .from('shopping_lists')
      .delete()
      .eq('id', listId)
      .eq('user_id', userId);
    if (error) {
      throw new BadGatewayException('Upstream Supabase error');
    }
  }

  async getItems(userId: string, listId: string): Promise<ListItem[]> {
    await this.assertListOwnership(userId, listId);
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('list_items')
      .select('*')
      .eq('list_id', listId)
      .order('id');
    if (error) {
      throw new BadGatewayException('Upstream Supabase error');
    }
    return ((data ?? []) as ListItemRow[]).map(toListItem);
  }

  async addItem(
    userId: string,
    listId: string,
    dto: AddListItemDto,
  ): Promise<ListItem> {
    await this.assertListOwnership(userId, listId);
    const imageUrl = await this.resolveImageUrl(dto.productId);
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('list_items')
      .insert({
        list_id: listId,
        product_id: dto.productId ?? null,
        name: dto.name,
        size: dto.size,
        category: dto.category,
        best_price: dto.price,
        avg_price: Number((dto.price * AVG_PRICE_MARKUP).toFixed(2)),
        checked: false,
        image_url: imageUrl,
        alternative: null,
      })
      .select('*')
      .single();
    if (error || !data) {
      throw new BadGatewayException('Upstream Supabase error');
    }
    return toListItem(data as ListItemRow);
  }

  async updateItem(
    userId: string,
    listId: string,
    itemId: string,
    dto: UpdateListItemDto,
  ): Promise<ListItem> {
    await this.assertListOwnership(userId, listId);
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('list_items')
      .update({ checked: dto.checked })
      .eq('id', itemId)
      .eq('list_id', listId)
      .select('*')
      .maybeSingle();
    if (error) {
      throw new BadGatewayException('Upstream Supabase error');
    }
    if (!data) {
      throw new NotFoundException('Item not found');
    }
    return toListItem(data as ListItemRow);
  }

  /** RN02 — troca o item pela alternativa, recalcula preços e zera a alternativa. */
  async swapItem(
    userId: string,
    listId: string,
    itemId: string,
  ): Promise<ListItem> {
    await this.assertListOwnership(userId, listId);
    const current = await this.fetchItem(listId, itemId);
    if (!current.alternative) {
      throw new UnprocessableEntityException(
        'Cannot swap: item has no alternative',
      );
    }
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('list_items')
      .update(buildSwapPatch(current.alternative))
      .eq('id', itemId)
      .eq('list_id', listId)
      .select('*')
      .single();
    if (error || !data) {
      throw new BadGatewayException('Upstream Supabase error');
    }
    return toListItem(data as ListItemRow);
  }

  async deleteItem(
    userId: string,
    listId: string,
    itemId: string,
  ): Promise<void> {
    await this.assertListOwnership(userId, listId);
    await this.fetchItem(listId, itemId);
    const { error } = await this.supabase
      .getAdminClient()
      .from('list_items')
      .delete()
      .eq('id', itemId)
      .eq('list_id', listId);
    if (error) {
      throw new BadGatewayException('Upstream Supabase error');
    }
  }

  /** RN04 — confirma que a lista pertence ao usuário; senão 404. */
  private async assertListOwnership(
    userId: string,
    listId: string,
  ): Promise<ListRow> {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('shopping_lists')
      .select('*')
      .eq('id', listId)
      .eq('user_id', userId)
      .maybeSingle();
    if (error) {
      throw new BadGatewayException('Upstream Supabase error');
    }
    if (!data) {
      throw new NotFoundException('List not found');
    }
    return data as ListRow;
  }

  private async fetchItem(
    listId: string,
    itemId: string,
  ): Promise<ListItemRow> {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('list_items')
      .select('*')
      .eq('id', itemId)
      .eq('list_id', listId)
      .maybeSingle();
    if (error) {
      throw new BadGatewayException('Upstream Supabase error');
    }
    if (!data) {
      throw new NotFoundException('Item not found');
    }
    return data as ListItemRow;
  }

  private async resolveImageUrl(productId?: string): Promise<string> {
    if (!productId) {
      return '';
    }
    const { data } = await this.supabase
      .getAdminClient()
      .from('products')
      .select('image_url')
      .eq('id', productId)
      .maybeSingle();
    return (data as { image_url?: string } | null)?.image_url ?? '';
  }
}
