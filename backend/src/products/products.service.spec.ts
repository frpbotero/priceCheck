import { NotFoundException } from '@nestjs/common';
import { ProductsService } from './products.service';
import { makeSupabaseMock } from '../test-utils/supabase-mock';
import { ProductRow } from './products.types';

const productRow: ProductRow = {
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

describe('ProductsService', () => {
  describe('findByBarcode (RF02)', () => {
    it('deve lançar NotFound quando o barcode não existe', async () => {
      const service = new ProductsService(
        makeSupabaseMock({ products: { data: null, error: null } }),
      );
      await expect(service.findByBarcode('000')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });

    it('deve montar o Product com trend e best price quando encontrado', async () => {
      const service = new ProductsService(
        makeSupabaseMock({
          products: { data: productRow, error: null },
          product_price_history: {
            data: [
              { product_id: 'p1', price: 30 },
              { product_id: 'p1', price: 40 },
            ],
            error: null,
          },
          deals: {
            data: [
              { product_id: 'p1', price: 5.15, stores: { name: 'Save-More' } },
            ],
            error: null,
          },
        }),
      );
      const product = await service.findByBarcode('78910001');
      expect(product).toEqual(
        expect.objectContaining({
          id: 'p1',
          trend90d: [30, 40],
          bestPrice: 5.15,
          bestPriceAt: 'Save-More',
          percentVsLastMonth: '+5%',
        }),
      );
    });
  });

  describe('findAll', () => {
    it('deve retornar lista vazia quando não há produtos', async () => {
      const service = new ProductsService(
        makeSupabaseMock({ products: { data: [], error: null } }),
      );
      expect(await service.findAll({})).toEqual([]);
    });
  });
});
