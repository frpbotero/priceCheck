import { buildMonthlySavings, toSavingsHistoryItem } from './savings.mapper';
import { SavingsRow } from './savings.types';

describe('savings.mapper', () => {
  const now = new Date('2026-06-15T00:00:00Z');

  function row(savings: number, createdAt: string): SavingsRow {
    return {
      id: Math.random().toString(),
      user_id: 'u1',
      name: 'Item',
      store_name: 'Store',
      savings,
      created_at: createdAt,
    };
  }

  describe('buildMonthlySavings (RF07)', () => {
    it('deve agregar economia por mês e marcar o mês atual como ativo', () => {
      const rows = [
        row(2.4, '2026-06-02T00:00:00Z'),
        row(1.6, '2026-06-10T00:00:00Z'),
        row(5.0, '2026-05-20T00:00:00Z'),
      ];
      const result = buildMonthlySavings(rows, now);

      expect(result).toHaveLength(5);
      expect(result.map((p) => p.month)).toEqual([
        'FEB',
        'MAR',
        'APR',
        'MAY',
        'JUN',
      ]);
      const jun = result.find((p) => p.month === 'JUN');
      const may = result.find((p) => p.month === 'MAY');
      expect(jun).toEqual({ month: 'JUN', value: 4, active: true });
      expect(may).toEqual({ month: 'MAY', value: 5, active: false });
    });

    it('deve retornar zeros quando não há economia (lista vazia)', () => {
      const result = buildMonthlySavings([], now);
      expect(result.every((p) => p.value === 0)).toBe(true);
      expect(result[result.length - 1].active).toBe(true);
    });
  });

  describe('toSavingsHistoryItem', () => {
    it('deve mapear para contrato camelCase', () => {
      expect(toSavingsHistoryItem(row(2.4, '2026-06-02T00:00:00Z'))).toEqual(
        expect.objectContaining({
          name: 'Item',
          storeName: 'Store',
          savings: 2.4,
        }),
      );
    });
  });
});
