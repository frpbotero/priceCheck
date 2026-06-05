import {
  computePercentVsLastMonth,
  pickBestPrice,
  toProduct,
} from './products.mapper';
import { ProductRow } from './products.types';

describe('products.mapper', () => {
  describe('computePercentVsLastMonth (RN03)', () => {
    it('deve retornar variação positiva quando preço subiu', () => {
      expect(computePercentVsLastMonth(5.49, 5.25)).toBe('+5%');
    });

    it('deve retornar variação negativa quando preço caiu', () => {
      expect(computePercentVsLastMonth(3.85, 4.4)).toBe('-13%');
    });

    it('deve retornar "Stable" quando preços são iguais', () => {
      expect(computePercentVsLastMonth(4.95, 4.95)).toBe('Stable');
    });

    it('deve retornar "Stable" quando histórico é zero/ inválido', () => {
      expect(computePercentVsLastMonth(5, 0)).toBe('Stable');
    });
  });

  describe('pickBestPrice (RN01)', () => {
    it('deve escolher o menor preço e a loja correspondente', () => {
      const result = pickBestPrice([
        { price: 5.49, store_name: 'Grocerly' },
        { price: 5.15, store_name: 'Save-More' },
        { price: 5.99, store_name: 'Fresh Mart' },
      ]);
      expect(result).toEqual({ bestPrice: 5.15, bestPriceAt: 'Save-More' });
    });

    it('deve ignorar preços inválidos (<= 0)', () => {
      const result = pickBestPrice([
        { price: 0, store_name: 'Bad' },
        { price: 4.2, store_name: 'Good' },
      ]);
      expect(result).toEqual({ bestPrice: 4.2, bestPriceAt: 'Good' });
    });

    it('deve retornar objeto vazio quando não há deals', () => {
      expect(pickBestPrice([])).toEqual({});
    });
  });

  describe('toProduct', () => {
    const row: ProductRow = {
      id: 'p1',
      name: 'Organic Whole Milk',
      brand: 'FarmFresh',
      size: '1 Gallon',
      category: 'Dairy',
      current_price: 5.49,
      avg_price: 5.49,
      historical_price: 5.25,
      image_url: 'http://img',
      barcode: '78910001',
      sparkline_type: 'up',
      created_at: '2026-01-01T00:00:00Z',
    };

    it('deve montar o contrato Product com trend, best price e variação', () => {
      const product = toProduct(
        row,
        [30, 40, 50],
        [{ price: 5.15, store_name: 'Save-More' }],
      );
      expect(product).toEqual(
        expect.objectContaining({
          id: 'p1',
          avgPrice: 5.49,
          currentPrice: 5.49,
          historicalPrice: 5.25,
          percentVsLastMonth: '+5%',
          trend90d: [30, 40, 50],
          bestPrice: 5.15,
          bestPriceAt: 'Save-More',
          barcode: '78910001',
        }),
      );
    });

    it('deve normalizar barcode nulo para undefined', () => {
      const product = toProduct({ ...row, barcode: null }, [], []);
      expect(product.barcode).toBeUndefined();
    });
  });
});
