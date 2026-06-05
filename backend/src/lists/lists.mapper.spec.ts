import { buildSwapPatch, computeSavings, toListItem } from './lists.mapper';
import { ListItemRow } from './lists.types';

describe('lists.mapper', () => {
  describe('computeSavings (RN08)', () => {
    it('deve calcular economia = avgPrice - bestPrice', () => {
      expect(computeSavings(24.5, 19.99)).toBe(4.51);
    });

    it('deve aplicar piso 0 quando bestPrice >= avgPrice', () => {
      expect(computeSavings(5, 7)).toBe(0);
    });
  });

  describe('buildSwapPatch (RN02)', () => {
    it('deve assumir name/price da alternativa, recalcular avg e zerar alternative', () => {
      const patch = buildSwapPatch({
        name: 'Traditional Rice',
        price: 9.0,
        savings: 3.5,
        imageUrl: 'http://alt',
      });
      expect(patch).toEqual({
        name: 'Traditional Rice',
        best_price: 9.0,
        avg_price: 10.2,
        alternative: null,
      });
    });
  });

  describe('toListItem', () => {
    const row: ListItemRow = {
      id: 'i1',
      list_id: 'l1',
      product_id: null,
      name: 'Rice',
      size: '5kg',
      category: 'Grains',
      avg_price: 24.5,
      best_price: 19.99,
      checked: true,
      image_url: 'http://img',
      alternative: null,
    };

    it('deve mapear linha para contrato camelCase', () => {
      expect(toListItem(row)).toEqual({
        id: 'i1',
        name: 'Rice',
        size: '5kg',
        category: 'Grains',
        avgPrice: 24.5,
        bestPrice: 19.99,
        checked: true,
        imageUrl: 'http://img',
        alternative: undefined,
      });
    });
  });
});
