import { formatUpdatedLabel, toCrowdsourcedDeal } from './stores.mapper';

describe('stores.mapper', () => {
  const now = new Date('2026-06-04T12:00:00Z');

  describe('formatUpdatedLabel (RN06)', () => {
    it('deve retornar "just now" para menos de 1 minuto', () => {
      expect(formatUpdatedLabel('2026-06-04T11:59:30Z', now)).toBe(
        'Updated just now',
      );
    });

    it('deve retornar minutos no plural', () => {
      expect(formatUpdatedLabel('2026-06-04T11:48:00Z', now)).toBe(
        'Updated 12 mins ago',
      );
    });

    it('deve retornar minuto no singular', () => {
      expect(formatUpdatedLabel('2026-06-04T11:59:00Z', now)).toBe(
        'Updated 1 min ago',
      );
    });

    it('deve retornar horas', () => {
      expect(formatUpdatedLabel('2026-06-04T09:00:00Z', now)).toBe(
        'Updated 3 hours ago',
      );
    });

    it('deve retornar dias', () => {
      expect(formatUpdatedLabel('2026-06-01T12:00:00Z', now)).toBe(
        'Updated 3 days ago',
      );
    });
  });

  describe('toCrowdsourcedDeal', () => {
    it('deve achatar joins de produto/loja e formatar o label', () => {
      const deal = toCrowdsourcedDeal(
        {
          id: 'd1',
          price: 4.99,
          badge: 'Best Deal',
          created_at: '2026-06-04T11:48:00Z',
          products: { name: 'Rice 5kg', image_url: 'http://img' },
          stores: { name: 'Supermarket A' },
        },
        now,
      );
      expect(deal).toEqual({
        id: 'd1',
        storeName: 'Supermarket A',
        productName: 'Rice 5kg',
        price: 4.99,
        badge: 'Best Deal',
        imageUrl: 'http://img',
        updatedTimeLabel: 'Updated 12 mins ago',
      });
    });

    it('deve lidar com joins retornados como array', () => {
      const deal = toCrowdsourcedDeal(
        {
          id: 'd2',
          price: 5.25,
          badge: null,
          created_at: '2026-06-04T11:59:30Z',
          products: [{ name: 'Beans', image_url: 'http://b' }],
          stores: [{ name: 'Fresh Mart' }],
        },
        now,
      );
      expect(deal.storeName).toBe('Fresh Mart');
      expect(deal.productName).toBe('Beans');
      expect(deal.badge).toBeUndefined();
    });
  });
});
