import {
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ListsService } from './lists.service';
import { makeSupabaseMock } from '../test-utils/supabase-mock';
import { ListItemRow, ListRow } from './lists.types';

const USER = 'user-1';

const listRow: ListRow = {
  id: 'l1',
  user_id: USER,
  name: 'Groceries',
  created_at: '2026-06-01T00:00:00Z',
};

function itemRow(overrides: Partial<ListItemRow> = {}): ListItemRow {
  return {
    id: 'i1',
    list_id: 'l1',
    product_id: null,
    name: 'Rice',
    size: '5kg',
    category: 'Grains',
    avg_price: 24.5,
    best_price: 19.99,
    checked: false,
    image_url: '',
    alternative: null,
    ...overrides,
  };
}

describe('ListsService', () => {
  describe('findAll', () => {
    it('deve retornar listas do usuário mapeadas', async () => {
      const service = new ListsService(
        makeSupabaseMock({
          shopping_lists: { data: [listRow], error: null },
        }),
      );
      const result = await service.findAll(USER);
      expect(result).toEqual([
        { id: 'l1', name: 'Groceries', createdAt: '2026-06-01T00:00:00Z' },
      ]);
    });

    it('deve retornar lista vazia quando não há listas', async () => {
      const service = new ListsService(
        makeSupabaseMock({ shopping_lists: { data: [], error: null } }),
      );
      expect(await service.findAll(USER)).toEqual([]);
    });
  });

  describe('getItems (RN04)', () => {
    it('deve lançar NotFound quando a lista é de outro usuário', async () => {
      const service = new ListsService(
        makeSupabaseMock({ shopping_lists: { data: null, error: null } }),
      );
      await expect(service.getItems(USER, 'l1')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });

    it('deve retornar itens quando a lista pertence ao usuário', async () => {
      const service = new ListsService(
        makeSupabaseMock({
          shopping_lists: { data: listRow, error: null },
          list_items: { data: [itemRow()], error: null },
        }),
      );
      const result = await service.getItems(USER, 'l1');
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('Rice');
    });
  });

  describe('updateItem', () => {
    it('deve atualizar checked do item da lista do usuário', async () => {
      const service = new ListsService(
        makeSupabaseMock({
          shopping_lists: { data: listRow, error: null },
          list_items: { data: itemRow({ checked: true }), error: null },
        }),
      );
      const result = await service.updateItem(USER, 'l1', 'i1', {
        checked: true,
      });
      expect(result.checked).toBe(true);
    });
  });

  describe('swapItem (RN02)', () => {
    it('deve lançar 422 quando o item não tem alternativa', async () => {
      const service = new ListsService(
        makeSupabaseMock({
          shopping_lists: { data: listRow, error: null },
          list_items: { data: itemRow({ alternative: null }), error: null },
        }),
      );
      await expect(service.swapItem(USER, 'l1', 'i1')).rejects.toBeInstanceOf(
        UnprocessableEntityException,
      );
    });
  });
});
