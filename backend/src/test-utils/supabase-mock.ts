/* eslint-disable @typescript-eslint/no-explicit-any */
import { SupabaseService } from '../supabase/supabase.service';

export interface QueryResult<T = any> {
  data: T;
  error: any;
}

/**
 * Constrói um query builder encadeável que resolve sempre para `result`.
 * Suporta tanto chains terminadas em maybeSingle()/single() quanto chains
 * "awaitadas" diretamente (thenable), ex.: `await from().select().order()`.
 */
export function queryBuilder(result: QueryResult) {
  const builder: any = {};
  const chain = () => builder;
  [
    'select',
    'eq',
    'in',
    'ilike',
    'order',
    'insert',
    'update',
    'delete',
  ].forEach((method) => {
    builder[method] = jest.fn(chain);
  });
  builder.maybeSingle = jest.fn(() => Promise.resolve(result));
  builder.single = jest.fn(() => Promise.resolve(result));
  builder.then = (resolve: any, reject: any) =>
    Promise.resolve(result).then(resolve, reject);
  return builder;
}

/** Mock de SupabaseService roteando `from(table)` por resultado configurado. */
export function makeSupabaseMock(
  byTable: Record<string, QueryResult>,
): SupabaseService {
  const client = {
    from: jest.fn((table: string) =>
      queryBuilder(byTable[table] ?? { data: null, error: null }),
    ),
    auth: {
      admin: {
        deleteUser: jest.fn().mockResolvedValue({ error: null }),
      },
    },
  };
  return {
    getAdminClient: () => client,
    getClient: () => client,
    ping: jest.fn().mockResolvedValue(true),
  } as unknown as SupabaseService;
}
