import { Product, MapMarker, CrowdsourcedDeal } from '../types';
import { StoreDeal } from '../services/products.service';

// ---------------------------------------------------------------------------
// Stores — reference data from Manaus (mirrors Supabase stores table)
// ---------------------------------------------------------------------------
export interface MockStore {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

export const MOCK_STORES: MockStore[] = [
  { id: 'store_1', name: 'DB Cidade Nova',          lat: -3.0497, lng: -60.0644 },
  { id: 'store_2', name: 'Nova Era Flores',          lat: -3.0686, lng: -60.0167 },
  { id: 'store_3', name: 'Atacadão Manaus',          lat: -3.1190, lng: -60.0217 },
  { id: 'store_4', name: 'Rede Líder Adrianópolis',  lat: -3.1002, lng: -60.0183 },
  { id: 'store_5', name: 'Pague Menos Parque 10',    lat: -3.0920, lng: -60.0280 },
  { id: 'store_6', name: 'Comper Sumaúma',           lat: -3.0350, lng: -60.0550 },
];

// ---------------------------------------------------------------------------
// Product store deals: { productId, storeId, storeName, price, badge? }
// ---------------------------------------------------------------------------
interface MockDealRow {
  productId: string;
  storeId: string;
  storeName: string;
  price: number;
  badge?: string;
}

const D: MockDealRow[] = [
  // prod_001 — Arroz Branco Tio João 5kg  (avg R$23.50)
  { productId: 'prod_001', storeId: 'store_1', storeName: 'DB Cidade Nova',         price: 23.49 },
  { productId: 'prod_001', storeId: 'store_2', storeName: 'Nova Era Flores',         price: 22.99 },
  { productId: 'prod_001', storeId: 'store_3', storeName: 'Atacadão Manaus',         price: 21.90, badge: 'Melhor Preço' },
  { productId: 'prod_001', storeId: 'store_4', storeName: 'Rede Líder Adrianópolis', price: 23.90 },
  { productId: 'prod_001', storeId: 'store_5', storeName: 'Pague Menos Parque 10',   price: 24.50 },
  { productId: 'prod_001', storeId: 'store_6', storeName: 'Comper Sumaúma',          price: 22.49 },

  // prod_002 — Feijão Carioca Camil 1kg  (avg R$7.80)
  { productId: 'prod_002', storeId: 'store_1', storeName: 'DB Cidade Nova',         price: 7.99 },
  { productId: 'prod_002', storeId: 'store_2', storeName: 'Nova Era Flores',         price: 7.49, badge: 'Oferta' },
  { productId: 'prod_002', storeId: 'store_3', storeName: 'Atacadão Manaus',         price: 6.99, badge: 'Melhor Preço' },
  { productId: 'prod_002', storeId: 'store_4', storeName: 'Rede Líder Adrianópolis', price: 8.29 },
  { productId: 'prod_002', storeId: 'store_5', storeName: 'Pague Menos Parque 10',   price: 7.89 },
  { productId: 'prod_002', storeId: 'store_6', storeName: 'Comper Sumaúma',          price: 7.69 },

  // prod_003 — Óleo de Soja Liza 900ml  (avg R$6.50)
  { productId: 'prod_003', storeId: 'store_1', storeName: 'DB Cidade Nova',         price: 6.79 },
  { productId: 'prod_003', storeId: 'store_2', storeName: 'Nova Era Flores',         price: 6.49 },
  { productId: 'prod_003', storeId: 'store_3', storeName: 'Atacadão Manaus',         price: 5.99, badge: 'Melhor Preço' },
  { productId: 'prod_003', storeId: 'store_4', storeName: 'Rede Líder Adrianópolis', price: 6.89 },
  { productId: 'prod_003', storeId: 'store_5', storeName: 'Pague Menos Parque 10',   price: 6.59 },
  { productId: 'prod_003', storeId: 'store_6', storeName: 'Comper Sumaúma',          price: 6.29 },

  // prod_004 — Leite Integral Parmalat 1L  (avg R$4.30)
  { productId: 'prod_004', storeId: 'store_1', storeName: 'DB Cidade Nova',         price: 4.49 },
  { productId: 'prod_004', storeId: 'store_2', storeName: 'Nova Era Flores',         price: 4.19, badge: 'Oferta' },
  { productId: 'prod_004', storeId: 'store_3', storeName: 'Atacadão Manaus',         price: 3.99, badge: 'Melhor Preço' },
  { productId: 'prod_004', storeId: 'store_4', storeName: 'Rede Líder Adrianópolis', price: 4.59 },
  { productId: 'prod_004', storeId: 'store_5', storeName: 'Pague Menos Parque 10',   price: 4.29 },
  { productId: 'prod_004', storeId: 'store_6', storeName: 'Comper Sumaúma',          price: 4.39 },

  // prod_005 — Café Moído Pilão 500g  (avg R$20.50)
  { productId: 'prod_005', storeId: 'store_1', storeName: 'DB Cidade Nova',         price: 21.90 },
  { productId: 'prod_005', storeId: 'store_2', storeName: 'Nova Era Flores',         price: 20.49 },
  { productId: 'prod_005', storeId: 'store_3', storeName: 'Atacadão Manaus',         price: 18.99, badge: 'Melhor Preço' },
  { productId: 'prod_005', storeId: 'store_4', storeName: 'Rede Líder Adrianópolis', price: 21.49 },
  { productId: 'prod_005', storeId: 'store_5', storeName: 'Pague Menos Parque 10',   price: 20.90 },
  { productId: 'prod_005', storeId: 'store_6', storeName: 'Comper Sumaúma',          price: 19.99 },

  // prod_006 — Açúcar Cristal União 1kg  (avg R$5.10)
  { productId: 'prod_006', storeId: 'store_1', storeName: 'DB Cidade Nova',         price: 5.29 },
  { productId: 'prod_006', storeId: 'store_2', storeName: 'Nova Era Flores',         price: 4.99 },
  { productId: 'prod_006', storeId: 'store_3', storeName: 'Atacadão Manaus',         price: 4.69, badge: 'Melhor Preço' },
  { productId: 'prod_006', storeId: 'store_4', storeName: 'Rede Líder Adrianópolis', price: 5.39 },
  { productId: 'prod_006', storeId: 'store_5', storeName: 'Pague Menos Parque 10',   price: 5.09 },
  { productId: 'prod_006', storeId: 'store_6', storeName: 'Comper Sumaúma',          price: 4.89 },

  // prod_007 — Macarrão Espaguete Barilla 500g  (avg R$4.70)
  { productId: 'prod_007', storeId: 'store_1', storeName: 'DB Cidade Nova',         price: 4.99 },
  { productId: 'prod_007', storeId: 'store_2', storeName: 'Nova Era Flores',         price: 4.79 },
  { productId: 'prod_007', storeId: 'store_3', storeName: 'Atacadão Manaus',         price: 4.29, badge: 'Melhor Preço' },
  { productId: 'prod_007', storeId: 'store_4', storeName: 'Rede Líder Adrianópolis', price: 4.89 },
  { productId: 'prod_007', storeId: 'store_5', storeName: 'Pague Menos Parque 10',   price: 4.69 },
  { productId: 'prod_007', storeId: 'store_6', storeName: 'Comper Sumaúma',          price: 4.49 },

  // prod_008 — Molho de Tomate Pomarola 340g  (avg R$3.40)
  { productId: 'prod_008', storeId: 'store_1', storeName: 'DB Cidade Nova',         price: 3.49 },
  { productId: 'prod_008', storeId: 'store_2', storeName: 'Nova Era Flores',         price: 3.29 },
  { productId: 'prod_008', storeId: 'store_3', storeName: 'Atacadão Manaus',         price: 2.99, badge: 'Melhor Preço' },
  { productId: 'prod_008', storeId: 'store_4', storeName: 'Rede Líder Adrianópolis', price: 3.59 },
  { productId: 'prod_008', storeId: 'store_5', storeName: 'Pague Menos Parque 10',   price: 3.39 },
  { productId: 'prod_008', storeId: 'store_6', storeName: 'Comper Sumaúma',          price: 3.19 },

  // prod_009 — Farinha de Mandioca Yoki 1kg  (avg R$6.20)
  { productId: 'prod_009', storeId: 'store_1', storeName: 'DB Cidade Nova',         price: 6.49 },
  { productId: 'prod_009', storeId: 'store_2', storeName: 'Nova Era Flores',         price: 5.99 },
  { productId: 'prod_009', storeId: 'store_3', storeName: 'Atacadão Manaus',         price: 5.49, badge: 'Melhor Preço' },
  { productId: 'prod_009', storeId: 'store_4', storeName: 'Rede Líder Adrianópolis', price: 6.29 },
  { productId: 'prod_009', storeId: 'store_5', storeName: 'Pague Menos Parque 10',   price: 6.39 },
  { productId: 'prod_009', storeId: 'store_6', storeName: 'Comper Sumaúma',          price: 5.79 },

  // prod_010 — Maionese Hellmann's 500g  (avg R$13.20)
  { productId: 'prod_010', storeId: 'store_1', storeName: 'DB Cidade Nova',         price: 13.99 },
  { productId: 'prod_010', storeId: 'store_2', storeName: 'Nova Era Flores',         price: 13.49 },
  { productId: 'prod_010', storeId: 'store_3', storeName: 'Atacadão Manaus',         price: 11.99, badge: 'Melhor Preço' },
  { productId: 'prod_010', storeId: 'store_4', storeName: 'Rede Líder Adrianópolis', price: 13.79 },
  { productId: 'prod_010', storeId: 'store_5', storeName: 'Pague Menos Parque 10',   price: 12.90 },
  { productId: 'prod_010', storeId: 'store_6', storeName: 'Comper Sumaúma',          price: 12.49 },

  // prod_011 — Detergente Líquido Ypê 500ml  (avg R$3.60)
  { productId: 'prod_011', storeId: 'store_1', storeName: 'DB Cidade Nova',         price: 3.79 },
  { productId: 'prod_011', storeId: 'store_2', storeName: 'Nova Era Flores',         price: 3.59 },
  { productId: 'prod_011', storeId: 'store_3', storeName: 'Atacadão Manaus',         price: 3.19, badge: 'Melhor Preço' },
  { productId: 'prod_011', storeId: 'store_4', storeName: 'Rede Líder Adrianópolis', price: 3.69 },
  { productId: 'prod_011', storeId: 'store_5', storeName: 'Pague Menos Parque 10',   price: 3.49 },
  { productId: 'prod_011', storeId: 'store_6', storeName: 'Comper Sumaúma',          price: 3.39 },

  // prod_012 — Sabão em Pó OMO 1kg  (avg R$23.00)
  { productId: 'prod_012', storeId: 'store_1', storeName: 'DB Cidade Nova',         price: 24.90 },
  { productId: 'prod_012', storeId: 'store_2', storeName: 'Nova Era Flores',         price: 23.49 },
  { productId: 'prod_012', storeId: 'store_3', storeName: 'Atacadão Manaus',         price: 20.99, badge: 'Melhor Preço' },
  { productId: 'prod_012', storeId: 'store_4', storeName: 'Rede Líder Adrianópolis', price: 23.99 },
  { productId: 'prod_012', storeId: 'store_5', storeName: 'Pague Menos Parque 10',   price: 22.90 },
  { productId: 'prod_012', storeId: 'store_6', storeName: 'Comper Sumaúma',          price: 21.99 },

  // prod_013 — Papel Higiênico Neve 12 rolos  (avg R$19.50)
  { productId: 'prod_013', storeId: 'store_1', storeName: 'DB Cidade Nova',         price: 20.49 },
  { productId: 'prod_013', storeId: 'store_2', storeName: 'Nova Era Flores',         price: 19.99 },
  { productId: 'prod_013', storeId: 'store_3', storeName: 'Atacadão Manaus',         price: 17.90, badge: 'Melhor Preço' },
  { productId: 'prod_013', storeId: 'store_4', storeName: 'Rede Líder Adrianópolis', price: 20.90 },
  { productId: 'prod_013', storeId: 'store_5', storeName: 'Pague Menos Parque 10',   price: 19.49 },
  { productId: 'prod_013', storeId: 'store_6', storeName: 'Comper Sumaúma',          price: 18.99 },

  // prod_014 — Sardinha em Lata Gomes da Costa 125g  (avg R$6.80)
  { productId: 'prod_014', storeId: 'store_1', storeName: 'DB Cidade Nova',         price: 6.99 },
  { productId: 'prod_014', storeId: 'store_2', storeName: 'Nova Era Flores',         price: 6.79 },
  { productId: 'prod_014', storeId: 'store_3', storeName: 'Atacadão Manaus',         price: 5.99, badge: 'Melhor Preço' },
  { productId: 'prod_014', storeId: 'store_4', storeName: 'Rede Líder Adrianópolis', price: 7.19 },
  { productId: 'prod_014', storeId: 'store_5', storeName: 'Pague Menos Parque 10',   price: 6.89 },
  { productId: 'prod_014', storeId: 'store_6', storeName: 'Comper Sumaúma',          price: 6.49 },

  // prod_015 — Manteiga com Sal Itambé 200g  (avg R$10.20)
  { productId: 'prod_015', storeId: 'store_1', storeName: 'DB Cidade Nova',         price: 10.99 },
  { productId: 'prod_015', storeId: 'store_2', storeName: 'Nova Era Flores',         price: 10.49 },
  { productId: 'prod_015', storeId: 'store_3', storeName: 'Atacadão Manaus',         price: 9.49, badge: 'Melhor Preço' },
  { productId: 'prod_015', storeId: 'store_4', storeName: 'Rede Líder Adrianópolis', price: 10.79 },
  { productId: 'prod_015', storeId: 'store_5', storeName: 'Pague Menos Parque 10',   price: 9.99 },
  { productId: 'prod_015', storeId: 'store_6', storeName: 'Comper Sumaúma',          price: 9.79 },

  // prod_016 — Pão de Forma Seven Boys 500g  (avg R$8.20)
  { productId: 'prod_016', storeId: 'store_1', storeName: 'DB Cidade Nova',         price: 8.49 },
  { productId: 'prod_016', storeId: 'store_2', storeName: 'Nova Era Flores',         price: 7.99 },
  { productId: 'prod_016', storeId: 'store_3', storeName: 'Atacadão Manaus',         price: 7.49, badge: 'Melhor Preço' },
  { productId: 'prod_016', storeId: 'store_4', storeName: 'Rede Líder Adrianópolis', price: 8.79 },
  { productId: 'prod_016', storeId: 'store_5', storeName: 'Pague Menos Parque 10',   price: 8.29 },
  { productId: 'prod_016', storeId: 'store_6', storeName: 'Comper Sumaúma',          price: 7.89 },

  // prod_017 — Queijo Mussarela Sadia 300g  (avg R$20.50)
  { productId: 'prod_017', storeId: 'store_1', storeName: 'DB Cidade Nova',         price: 21.90 },
  { productId: 'prod_017', storeId: 'store_2', storeName: 'Nova Era Flores',         price: 20.49 },
  { productId: 'prod_017', storeId: 'store_3', storeName: 'Atacadão Manaus',         price: 18.99, badge: 'Melhor Preço' },
  { productId: 'prod_017', storeId: 'store_4', storeName: 'Rede Líder Adrianópolis', price: 21.49 },
  { productId: 'prod_017', storeId: 'store_5', storeName: 'Pague Menos Parque 10',   price: 20.90 },
  { productId: 'prod_017', storeId: 'store_6', storeName: 'Comper Sumaúma',          price: 19.99 },

  // prod_018 — Frango Inteiro Sadia 1kg  (avg R$15.50)
  { productId: 'prod_018', storeId: 'store_1', storeName: 'DB Cidade Nova',         price: 16.49 },
  { productId: 'prod_018', storeId: 'store_2', storeName: 'Nova Era Flores',         price: 15.99 },
  { productId: 'prod_018', storeId: 'store_3', storeName: 'Atacadão Manaus',         price: 13.99, badge: 'Melhor Preço' },
  { productId: 'prod_018', storeId: 'store_4', storeName: 'Rede Líder Adrianópolis', price: 15.49 },
  { productId: 'prod_018', storeId: 'store_5', storeName: 'Pague Menos Parque 10',   price: 15.90 },
  { productId: 'prod_018', storeId: 'store_6', storeName: 'Comper Sumaúma',          price: 14.99 },

  // prod_019 — Arroz Integral Camil 1kg  (avg R$6.30)
  { productId: 'prod_019', storeId: 'store_1', storeName: 'DB Cidade Nova',         price: 6.79 },
  { productId: 'prod_019', storeId: 'store_2', storeName: 'Nova Era Flores',         price: 6.49 },
  { productId: 'prod_019', storeId: 'store_3', storeName: 'Atacadão Manaus',         price: 5.79, badge: 'Melhor Preço' },
  { productId: 'prod_019', storeId: 'store_4', storeName: 'Rede Líder Adrianópolis', price: 6.59 },
  { productId: 'prod_019', storeId: 'store_5', storeName: 'Pague Menos Parque 10',   price: 6.29 },
  { productId: 'prod_019', storeId: 'store_6', storeName: 'Comper Sumaúma',          price: 5.99 },

  // prod_020 — Feijão Preto Camil 1kg  (avg R$8.50)
  { productId: 'prod_020', storeId: 'store_1', storeName: 'DB Cidade Nova',         price: 8.99 },
  { productId: 'prod_020', storeId: 'store_2', storeName: 'Nova Era Flores',         price: 8.49 },
  { productId: 'prod_020', storeId: 'store_3', storeName: 'Atacadão Manaus',         price: 7.49, badge: 'Melhor Preço' },
  { productId: 'prod_020', storeId: 'store_4', storeName: 'Rede Líder Adrianópolis', price: 8.79 },
  { productId: 'prod_020', storeId: 'store_5', storeName: 'Pague Menos Parque 10',   price: 8.29 },
  { productId: 'prod_020', storeId: 'store_6', storeName: 'Comper Sumaúma',          price: 7.99 },

  // prod_021 — Macarrão Parafuso Dona Benta 500g  (avg R$4.50)
  { productId: 'prod_021', storeId: 'store_1', storeName: 'DB Cidade Nova',         price: 4.59 },
  { productId: 'prod_021', storeId: 'store_2', storeName: 'Nova Era Flores',         price: 4.29 },
  { productId: 'prod_021', storeId: 'store_3', storeName: 'Atacadão Manaus',         price: 3.99, badge: 'Melhor Preço' },
  { productId: 'prod_021', storeId: 'store_4', storeName: 'Rede Líder Adrianópolis', price: 4.79 },
  { productId: 'prod_021', storeId: 'store_5', storeName: 'Pague Menos Parque 10',   price: 4.49 },
  { productId: 'prod_021', storeId: 'store_6', storeName: 'Comper Sumaúma',          price: 4.19 },

  // prod_022 — Leite Integral Italac 1L  (avg R$4.50)
  { productId: 'prod_022', storeId: 'store_1', storeName: 'DB Cidade Nova',         price: 4.59 },
  { productId: 'prod_022', storeId: 'store_2', storeName: 'Nova Era Flores',         price: 4.39 },
  { productId: 'prod_022', storeId: 'store_3', storeName: 'Atacadão Manaus',         price: 4.09, badge: 'Melhor Preço' },
  { productId: 'prod_022', storeId: 'store_4', storeName: 'Rede Líder Adrianópolis', price: 4.79 },
  { productId: 'prod_022', storeId: 'store_5', storeName: 'Pague Menos Parque 10',   price: 4.49 },
  { productId: 'prod_022', storeId: 'store_6', storeName: 'Comper Sumaúma',          price: 4.29 },

  // prod_023 — Açúcar Cristal Itamarati 1kg  (avg R$4.80)
  { productId: 'prod_023', storeId: 'store_1', storeName: 'DB Cidade Nova',         price: 4.89 },
  { productId: 'prod_023', storeId: 'store_2', storeName: 'Nova Era Flores',         price: 4.59 },
  { productId: 'prod_023', storeId: 'store_3', storeName: 'Atacadão Manaus',         price: 4.39, badge: 'Melhor Preço' },
  { productId: 'prod_023', storeId: 'store_4', storeName: 'Rede Líder Adrianópolis', price: 5.09 },
  { productId: 'prod_023', storeId: 'store_5', storeName: 'Pague Menos Parque 10',   price: 4.79 },
  { productId: 'prod_023', storeId: 'store_6', storeName: 'Comper Sumaúma',          price: 4.69 },

  // prod_024 — Farinha de Trigo Trigolar 1kg  (avg R$5.20)
  { productId: 'prod_024', storeId: 'store_1', storeName: 'DB Cidade Nova',         price: 5.29 },
  { productId: 'prod_024', storeId: 'store_2', storeName: 'Nova Era Flores',         price: 5.09 },
  { productId: 'prod_024', storeId: 'store_3', storeName: 'Atacadão Manaus',         price: 4.79, badge: 'Melhor Preço' },
  { productId: 'prod_024', storeId: 'store_4', storeName: 'Rede Líder Adrianópolis', price: 5.49 },
  { productId: 'prod_024', storeId: 'store_5', storeName: 'Pague Menos Parque 10',   price: 5.19 },
  { productId: 'prod_024', storeId: 'store_6', storeName: 'Comper Sumaúma',          price: 4.99 },

  // prod_025 — Seleta de Legumes Quero 170g  (avg R$6.20)
  { productId: 'prod_025', storeId: 'store_1', storeName: 'DB Cidade Nova',         price: 6.29 },
  { productId: 'prod_025', storeId: 'store_2', storeName: 'Nova Era Flores',         price: 5.89 },
  { productId: 'prod_025', storeId: 'store_3', storeName: 'Atacadão Manaus',         price: 5.49, badge: 'Melhor Preço' },
  { productId: 'prod_025', storeId: 'store_4', storeName: 'Rede Líder Adrianópolis', price: 6.49 },
  { productId: 'prod_025', storeId: 'store_5', storeName: 'Pague Menos Parque 10',   price: 6.19 },
  { productId: 'prod_025', storeId: 'store_6', storeName: 'Comper Sumaúma',          price: 5.99 },

  // prod_026 — Creme de Leite Italac 200g  (avg R$3.80)
  { productId: 'prod_026', storeId: 'store_1', storeName: 'DB Cidade Nova',         price: 3.89 },
  { productId: 'prod_026', storeId: 'store_2', storeName: 'Nova Era Flores',         price: 3.69 },
  { productId: 'prod_026', storeId: 'store_3', storeName: 'Atacadão Manaus',         price: 3.39, badge: 'Melhor Preço' },
  { productId: 'prod_026', storeId: 'store_4', storeName: 'Rede Líder Adrianópolis', price: 3.99 },
  { productId: 'prod_026', storeId: 'store_5', storeName: 'Pague Menos Parque 10',   price: 3.79 },
  { productId: 'prod_026', storeId: 'store_6', storeName: 'Comper Sumaúma',          price: 3.59 },

  // prod_027 — Filé de Peito de Frango Seara 1kg  (avg R$22.00)
  { productId: 'prod_027', storeId: 'store_1', storeName: 'DB Cidade Nova',         price: 22.49 },
  { productId: 'prod_027', storeId: 'store_2', storeName: 'Nova Era Flores',         price: 21.99 },
  { productId: 'prod_027', storeId: 'store_3', storeName: 'Atacadão Manaus',         price: 19.90, badge: 'Melhor Preço' },
  { productId: 'prod_027', storeId: 'store_4', storeName: 'Rede Líder Adrianópolis', price: 23.49 },
  { productId: 'prod_027', storeId: 'store_5', storeName: 'Pague Menos Parque 10',   price: 22.29 },
  { productId: 'prod_027', storeId: 'store_6', storeName: 'Comper Sumaúma',          price: 21.49 },

  // prod_028 — Macarrão Espaguete N.8 Dona Benta 500g  (avg R$4.20)
  { productId: 'prod_028', storeId: 'store_1', storeName: 'DB Cidade Nova',         price: 4.29 },
  { productId: 'prod_028', storeId: 'store_2', storeName: 'Nova Era Flores',         price: 4.09 },
  { productId: 'prod_028', storeId: 'store_3', storeName: 'Atacadão Manaus',         price: 3.79, badge: 'Melhor Preço' },
  { productId: 'prod_028', storeId: 'store_4', storeName: 'Rede Líder Adrianópolis', price: 4.49 },
  { productId: 'prod_028', storeId: 'store_5', storeName: 'Pague Menos Parque 10',   price: 4.19 },
  { productId: 'prod_028', storeId: 'store_6', storeName: 'Comper Sumaúma',          price: 3.99 },
];

// ---------------------------------------------------------------------------
// Products catalog
// ---------------------------------------------------------------------------
export const MOCK_PRODUCTS: Product[] = [
  {
    id: 'prod_001',
    name: 'Arroz Branco',
    brand: 'Tio João',
    size: '5 kg',
    category: 'Grãos e Cereais',
    currentPrice: 21.90,
    avgPrice: 23.50,
    historicalPrice: 26.90,
    discountPercent: -19,
    percentVsLastMonth: '-7% vs mês passado',
    imageUrl: '',
    sparklineType: 'down',
    trend90d: [26.90, 25.50, 24.80, 24.20, 23.90, 23.50, 21.90],
    bestPriceAt: 'Atacadão Manaus',
    bestPrice: 21.90,
    barcode: '7891234560001',
  },
  {
    id: 'prod_002',
    name: 'Feijão Carioca',
    brand: 'Camil',
    size: '1 kg',
    category: 'Grãos e Cereais',
    currentPrice: 6.99,
    avgPrice: 7.80,
    historicalPrice: 9.20,
    discountPercent: -24,
    percentVsLastMonth: '-9% vs mês passado',
    imageUrl: '',
    sparklineType: 'down',
    trend90d: [9.20, 8.80, 8.40, 8.10, 7.90, 7.65, 6.99],
    bestPriceAt: 'Atacadão Manaus',
    bestPrice: 6.99,
    barcode: '7891234560002',
  },
  {
    id: 'prod_003',
    name: 'Óleo de Soja',
    brand: 'Liza',
    size: '900 ml',
    category: 'Óleos e Gorduras',
    currentPrice: 5.99,
    avgPrice: 6.50,
    historicalPrice: 7.80,
    discountPercent: -23,
    percentVsLastMonth: '-8% vs mês passado',
    imageUrl: '',
    sparklineType: 'down',
    trend90d: [7.80, 7.40, 7.10, 6.90, 6.70, 6.50, 5.99],
    bestPriceAt: 'Atacadão Manaus',
    bestPrice: 5.99,
    barcode: '7891234560003',
  },
  {
    id: 'prod_004',
    name: 'Leite Integral',
    brand: 'Parmalat',
    size: '1 L',
    category: 'Frios e Laticínios',
    currentPrice: 3.99,
    avgPrice: 4.30,
    historicalPrice: 4.80,
    discountPercent: -17,
    percentVsLastMonth: '-7% vs mês passado',
    imageUrl: '',
    sparklineType: 'down',
    trend90d: [4.80, 4.65, 4.50, 4.40, 4.35, 4.30, 3.99],
    bestPriceAt: 'Atacadão Manaus',
    bestPrice: 3.99,
    barcode: '7891234560004',
  },
  {
    id: 'prod_005',
    name: 'Café Moído',
    brand: 'Pilão',
    size: '500 g',
    category: 'Matinais e Café',
    currentPrice: 18.99,
    avgPrice: 20.50,
    historicalPrice: 23.90,
    discountPercent: -21,
    percentVsLastMonth: '-7% vs mês passado',
    imageUrl: '',
    sparklineType: 'down',
    trend90d: [23.90, 22.80, 21.90, 21.20, 20.80, 20.50, 18.99],
    bestPriceAt: 'Atacadão Manaus',
    bestPrice: 18.99,
    barcode: '7891234560005',
  },
  {
    id: 'prod_006',
    name: 'Açúcar Cristal',
    brand: 'União',
    size: '1 kg',
    category: 'Matinais e Café',
    currentPrice: 4.69,
    avgPrice: 5.10,
    historicalPrice: 5.90,
    discountPercent: -21,
    percentVsLastMonth: '-7% vs mês passado',
    imageUrl: '',
    sparklineType: 'down',
    trend90d: [5.90, 5.70, 5.40, 5.20, 5.10, 5.05, 4.69],
    bestPriceAt: 'Atacadão Manaus',
    bestPrice: 4.69,
    barcode: '7891234560006',
  },
  {
    id: 'prod_007',
    name: 'Macarrão Espaguete',
    brand: 'Barilla',
    size: '500 g',
    category: 'Massas e Molhos',
    currentPrice: 4.29,
    avgPrice: 4.70,
    historicalPrice: 5.20,
    discountPercent: -18,
    percentVsLastMonth: '-7% vs mês passado',
    imageUrl: '',
    sparklineType: 'down',
    trend90d: [5.20, 5.00, 4.90, 4.80, 4.70, 4.60, 4.29],
    bestPriceAt: 'Atacadão Manaus',
    bestPrice: 4.29,
    barcode: '7891234560007',
  },
  {
    id: 'prod_008',
    name: 'Molho de Tomate',
    brand: 'Pomarola',
    size: '340 g',
    category: 'Massas e Molhos',
    currentPrice: 2.99,
    avgPrice: 3.40,
    historicalPrice: 3.90,
    discountPercent: -23,
    percentVsLastMonth: '-12% vs mês passado',
    imageUrl: '',
    sparklineType: 'down',
    trend90d: [3.90, 3.75, 3.60, 3.50, 3.45, 3.40, 2.99],
    bestPriceAt: 'Atacadão Manaus',
    bestPrice: 2.99,
    barcode: '7891234560008',
  },
  {
    id: 'prod_009',
    name: 'Farinha de Mandioca',
    brand: 'Yoki',
    size: '1 kg',
    category: 'Farinhas e Grãos Moídos',
    currentPrice: 5.49,
    avgPrice: 6.20,
    historicalPrice: 7.50,
    discountPercent: -27,
    percentVsLastMonth: '-11% vs mês passado',
    imageUrl: '',
    sparklineType: 'down',
    trend90d: [7.50, 7.20, 6.90, 6.60, 6.40, 6.20, 5.49],
    bestPriceAt: 'Atacadão Manaus',
    bestPrice: 5.49,
    barcode: '7891234560009',
  },
  {
    id: 'prod_010',
    name: 'Maionese',
    brand: "Hellmann's",
    size: '500 g',
    category: 'Temperos e Condimentos',
    currentPrice: 11.99,
    avgPrice: 13.20,
    historicalPrice: 15.90,
    discountPercent: -25,
    percentVsLastMonth: '-9% vs mês passado',
    imageUrl: '',
    sparklineType: 'down',
    trend90d: [15.90, 15.20, 14.50, 13.90, 13.50, 13.20, 11.99],
    bestPriceAt: 'Atacadão Manaus',
    bestPrice: 11.99,
    barcode: '7891234560010',
  },
  {
    id: 'prod_011',
    name: 'Detergente Líquido',
    brand: 'Ypê',
    size: '500 ml',
    category: 'Limpeza e Utilidades',
    currentPrice: 3.19,
    avgPrice: 3.60,
    historicalPrice: 4.20,
    discountPercent: -24,
    percentVsLastMonth: '-11% vs mês passado',
    imageUrl: '',
    sparklineType: 'down',
    trend90d: [4.20, 4.00, 3.85, 3.75, 3.65, 3.60, 3.19],
    bestPriceAt: 'Atacadão Manaus',
    bestPrice: 3.19,
    barcode: '7891234560011',
  },
  {
    id: 'prod_012',
    name: 'Sabão em Pó',
    brand: 'OMO',
    size: '1 kg',
    category: 'Limpeza e Utilidades',
    currentPrice: 20.99,
    avgPrice: 23.00,
    historicalPrice: 26.50,
    discountPercent: -21,
    percentVsLastMonth: '-9% vs mês passado',
    imageUrl: '',
    sparklineType: 'down',
    trend90d: [26.50, 25.00, 24.00, 23.50, 23.00, 22.50, 20.99],
    bestPriceAt: 'Atacadão Manaus',
    bestPrice: 20.99,
    barcode: '7891234560012',
  },
  {
    id: 'prod_013',
    name: 'Papel Higiênico',
    brand: 'Neve',
    size: '12 rolos',
    category: 'Higiene Pessoal',
    currentPrice: 17.90,
    avgPrice: 19.50,
    historicalPrice: 22.90,
    discountPercent: -22,
    percentVsLastMonth: '-8% vs mês passado',
    imageUrl: '',
    sparklineType: 'down',
    trend90d: [22.90, 22.00, 21.20, 20.50, 20.00, 19.50, 17.90],
    bestPriceAt: 'Atacadão Manaus',
    bestPrice: 17.90,
    barcode: '7891234560013',
  },
  {
    id: 'prod_014',
    name: 'Sardinha em Lata',
    brand: 'Gomes da Costa',
    size: '125 g',
    category: 'Enlatados e Conservas',
    currentPrice: 5.99,
    avgPrice: 6.80,
    historicalPrice: 8.20,
    discountPercent: -27,
    percentVsLastMonth: '-12% vs mês passado',
    imageUrl: '',
    sparklineType: 'down',
    trend90d: [8.20, 7.80, 7.40, 7.10, 6.90, 6.70, 5.99],
    bestPriceAt: 'Atacadão Manaus',
    bestPrice: 5.99,
    barcode: '7891234560014',
  },
  {
    id: 'prod_015',
    name: 'Manteiga com Sal',
    brand: 'Itambé',
    size: '200 g',
    category: 'Frios e Laticínios',
    currentPrice: 9.49,
    avgPrice: 10.20,
    historicalPrice: 11.90,
    discountPercent: -20,
    percentVsLastMonth: '-7% vs mês passado',
    imageUrl: '',
    sparklineType: 'down',
    trend90d: [11.90, 11.40, 10.90, 10.50, 10.30, 10.20, 9.49],
    bestPriceAt: 'Atacadão Manaus',
    bestPrice: 9.49,
    barcode: '7891234560015',
  },
  {
    id: 'prod_016',
    name: 'Pão de Forma',
    brand: 'Seven Boys',
    size: '500 g',
    category: 'Padaria e Confeitaria',
    currentPrice: 7.49,
    avgPrice: 8.20,
    historicalPrice: 9.50,
    discountPercent: -21,
    percentVsLastMonth: '-9% vs mês passado',
    imageUrl: '',
    sparklineType: 'down',
    trend90d: [9.50, 9.20, 8.80, 8.50, 8.30, 8.20, 7.49],
    bestPriceAt: 'Atacadão Manaus',
    bestPrice: 7.49,
    barcode: '7891234560016',
  },
  {
    id: 'prod_017',
    name: 'Queijo Mussarela',
    brand: 'Sadia',
    size: '300 g',
    category: 'Frios e Laticínios',
    currentPrice: 18.99,
    avgPrice: 20.50,
    historicalPrice: 24.90,
    discountPercent: -24,
    percentVsLastMonth: '-7% vs mês passado',
    imageUrl: '',
    sparklineType: 'down',
    trend90d: [24.90, 23.50, 22.40, 21.50, 21.00, 20.50, 18.99],
    bestPriceAt: 'Atacadão Manaus',
    bestPrice: 18.99,
    barcode: '7891234560017',
  },
  {
    id: 'prod_018',
    name: 'Frango Inteiro',
    brand: 'Sadia',
    size: '1 kg',
    category: 'Açougue e Peixaria',
    currentPrice: 13.99,
    avgPrice: 15.50,
    historicalPrice: 18.90,
    discountPercent: -26,
    percentVsLastMonth: '-10% vs mês passado',
    imageUrl: '',
    sparklineType: 'down',
    trend90d: [18.90, 18.00, 17.20, 16.50, 15.90, 15.50, 13.99],
    bestPriceAt: 'Atacadão Manaus',
    bestPrice: 13.99,
    barcode: '7891234560018',
  },
  {
    id: 'prod_019',
    name: 'Arroz Integral',
    brand: 'Camil',
    size: '1 kg',
    category: 'Grãos e Cereais',
    currentPrice: 5.79,
    avgPrice: 6.30,
    historicalPrice: 7.20,
    discountPercent: -20,
    percentVsLastMonth: '-8% vs mês passado',
    imageUrl: '',
    sparklineType: 'down',
    trend90d: [7.20, 7.00, 6.80, 6.60, 6.40, 6.20, 5.79],
    bestPriceAt: 'Atacadão Manaus',
    bestPrice: 5.79,
    barcode: '7891234560019',
  },
  {
    id: 'prod_020',
    name: 'Feijão Preto',
    brand: 'Camil',
    size: '1 kg',
    category: 'Grãos e Cereais',
    currentPrice: 7.49,
    avgPrice: 8.50,
    historicalPrice: 10.20,
    discountPercent: -27,
    percentVsLastMonth: '-12% vs mês passado',
    imageUrl: '',
    sparklineType: 'down',
    trend90d: [10.20, 9.80, 9.40, 9.00, 8.75, 8.50, 7.49],
    bestPriceAt: 'Atacadão Manaus',
    bestPrice: 7.49,
    barcode: '7891234560020',
  },
  {
    id: 'prod_021',
    name: 'Macarrão Parafuso',
    brand: 'Dona Benta',
    size: '500 g',
    category: 'Massas e Molhos',
    currentPrice: 3.99,
    avgPrice: 4.50,
    historicalPrice: 5.10,
    discountPercent: -22,
    percentVsLastMonth: '-8% vs mês passado',
    imageUrl: '',
    sparklineType: 'down',
    trend90d: [5.10, 4.90, 4.75, 4.65, 4.55, 4.50, 3.99],
    bestPriceAt: 'Atacadão Manaus',
    bestPrice: 3.99,
    barcode: '7896005286593',
  },
  {
    id: 'prod_022',
    name: 'Leite Integral',
    brand: 'Italac',
    size: '1 L',
    category: 'Frios e Laticínios',
    currentPrice: 4.09,
    avgPrice: 4.50,
    historicalPrice: 5.00,
    discountPercent: -18,
    percentVsLastMonth: '-6% vs mês passado',
    imageUrl: '',
    sparklineType: 'down',
    trend90d: [5.00, 4.85, 4.70, 4.60, 4.55, 4.50, 4.09],
    bestPriceAt: 'Atacadão Manaus',
    bestPrice: 4.09,
    barcode: '7898080640611',
  },
  {
    id: 'prod_023',
    name: 'Açúcar Cristal',
    brand: 'Itamarati',
    size: '1 kg',
    category: 'Matinais e Café',
    currentPrice: 4.39,
    avgPrice: 4.80,
    historicalPrice: 5.50,
    discountPercent: -20,
    percentVsLastMonth: '-7% vs mês passado',
    imageUrl: '',
    sparklineType: 'down',
    trend90d: [5.50, 5.30, 5.10, 4.95, 4.85, 4.80, 4.39],
    bestPriceAt: 'Atacadão Manaus',
    bestPrice: 4.39,
    barcode: '7896433800378',
  },
  {
    id: 'prod_024',
    name: 'Farinha de Trigo Tipo 1',
    brand: 'Trigolar',
    size: '1 kg',
    category: 'Farinhas e Grãos Moídos',
    currentPrice: 4.79,
    avgPrice: 5.20,
    historicalPrice: 6.00,
    discountPercent: -20,
    percentVsLastMonth: '-8% vs mês passado',
    imageUrl: '',
    sparklineType: 'down',
    trend90d: [6.00, 5.80, 5.60, 5.40, 5.30, 5.20, 4.79],
    bestPriceAt: 'Atacadão Manaus',
    bestPrice: 4.79,
    barcode: '7896476500019',
  },
  {
    id: 'prod_025',
    name: 'Seleta de Legumes',
    brand: 'Quero',
    size: '170 g',
    category: 'Enlatados e Conservas',
    currentPrice: 5.49,
    avgPrice: 6.20,
    historicalPrice: 7.40,
    discountPercent: -26,
    percentVsLastMonth: '-10% vs mês passado',
    imageUrl: '',
    sparklineType: 'down',
    trend90d: [7.40, 7.10, 6.80, 6.55, 6.35, 6.20, 5.49],
    bestPriceAt: 'Atacadão Manaus',
    bestPrice: 5.49,
    barcode: '7896102500530',
  },
  {
    id: 'prod_026',
    name: 'Creme de Leite',
    brand: 'Italac',
    size: '200 g',
    category: 'Frios e Laticínios',
    currentPrice: 3.39,
    avgPrice: 3.80,
    historicalPrice: 4.40,
    discountPercent: -23,
    percentVsLastMonth: '-9% vs mês passado',
    imageUrl: '',
    sparklineType: 'down',
    trend90d: [4.40, 4.25, 4.10, 3.99, 3.90, 3.80, 3.39],
    bestPriceAt: 'Atacadão Manaus',
    bestPrice: 3.39,
    barcode: '7898080640222',
  },
  {
    id: 'prod_027',
    name: 'Filé de Peito de Frango',
    brand: 'Seara',
    size: '1 kg',
    category: 'Açougue e Peixaria',
    currentPrice: 19.90,
    avgPrice: 22.00,
    historicalPrice: 26.50,
    discountPercent: -25,
    percentVsLastMonth: '-10% vs mês passado',
    imageUrl: '',
    sparklineType: 'down',
    trend90d: [26.50, 25.50, 24.50, 23.50, 22.80, 22.00, 19.90],
    bestPriceAt: 'Atacadão Manaus',
    bestPrice: 19.90,
    barcode: '7891070696807',
  },
  {
    id: 'prod_028',
    name: 'Macarrão Espaguete N.8',
    brand: 'Dona Benta',
    size: '500 g',
    category: 'Massas e Molhos',
    currentPrice: 3.79,
    avgPrice: 4.20,
    historicalPrice: 4.90,
    discountPercent: -23,
    percentVsLastMonth: '-8% vs mês passado',
    imageUrl: '',
    sparklineType: 'down',
    trend90d: [4.90, 4.70, 4.55, 4.40, 4.30, 4.20, 3.79],
    bestPriceAt: 'Atacadão Manaus',
    bestPrice: 3.79,
    barcode: '7896005286579',
  },
];

// ---------------------------------------------------------------------------
// Query helpers
// ---------------------------------------------------------------------------
const normalize = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function searchMockProducts(query?: string, category?: string): Product[] {
  let results = MOCK_PRODUCTS;
  if (category) {
    results = results.filter((p) => p.category === category);
  }
  if (query && query.trim()) {
    const q = normalize(query.trim());
    results = results.filter(
      (p) =>
        normalize(p.name).includes(q) ||
        normalize(p.brand).includes(q) ||
        normalize(p.category).includes(q),
    );
  }
  return results;
}

export function getMockProductById(id: string): Product | undefined {
  return MOCK_PRODUCTS.find((p) => p.id === id);
}

export function getMockProductByBarcode(barcode: string): Product | undefined {
  return MOCK_PRODUCTS.find((p) => p.barcode === barcode);
}

export function getMockProductDeals(productId: string): StoreDeal[] {
  return D.filter((d) => d.productId === productId)
    .sort((a, b) => a.price - b.price)
    .map((d) => ({ storeName: d.storeName, price: d.price }));
}

// ---------------------------------------------------------------------------
// Map data: markers + crowdsourced deals for MapTab
// ---------------------------------------------------------------------------
export function getMockMapMarkers(): MapMarker[] {
  const minByStore = new Map<string, number>();
  for (const d of D) {
    const cur = minByStore.get(d.storeId);
    if (cur === undefined || d.price < cur) minByStore.set(d.storeId, d.price);
  }

  const cssPositions: Record<string, { topPercent: string; leftPercent: string }> = {
    store_1: { topPercent: '18%', leftPercent: '20%' },
    store_2: { topPercent: '38%', leftPercent: '64%' },
    store_3: { topPercent: '62%', leftPercent: '48%' },
    store_4: { topPercent: '50%', leftPercent: '58%' },
    store_5: { topPercent: '54%', leftPercent: '34%' },
    store_6: { topPercent: '12%', leftPercent: '44%' },
  };
  const delays = ['0s', '0.3s', '0.6s', '0.9s', '1.2s', '1.5s'];

  return MOCK_STORES.map((s, i) => ({
    id: s.id,
    lat: s.lat,
    lng: s.lng,
    price: minByStore.get(s.id) ?? 0,
    storeName: s.name,
    topPercent: cssPositions[s.id]?.topPercent ?? '50%',
    leftPercent: cssPositions[s.id]?.leftPercent ?? '50%',
    animationDelay: delays[i] ?? '0s',
  }));
}

// Top highlight deals for the "Rede Próxima" default view (best deal per store)
export function getMockCrowdsourcedDeals(): CrowdsourcedDeal[] {
  const highlights: { productId: string; storeId: string }[] = [
    { productId: 'prod_001', storeId: 'store_3' }, // Arroz 5kg Atacadão
    { productId: 'prod_002', storeId: 'store_2' }, // Feijão Carioca Nova Era
    { productId: 'prod_004', storeId: 'store_3' }, // Leite Integral Atacadão
    { productId: 'prod_005', storeId: 'store_6' }, // Café Moído Comper
    { productId: 'prod_013', storeId: 'store_3' }, // Papel Higiênico Atacadão
    { productId: 'prod_017', storeId: 'store_3' }, // Queijo Mussarela Atacadão
    { productId: 'prod_018', storeId: 'store_3' }, // Frango Inteiro Atacadão
    { productId: 'prod_010', storeId: 'store_5' }, // Maionese Pague Menos
  ];

  return highlights.map((h, i) => {
    const product = MOCK_PRODUCTS.find((p) => p.id === h.productId)!;
    const deal = D.find((d) => d.productId === h.productId && d.storeId === h.storeId)!;
    const store = MOCK_STORES.find((s) => s.id === h.storeId)!;
    return {
      id: `cd_${i + 1}`,
      storeName: store.name,
      productName: `${product.name} ${product.size} • ${product.brand}`,
      price: deal.price,
      badge: deal.badge,
      imageUrl: '',
      updatedTimeLabel: 'Via SEFAZ-AM',
    };
  });
}

// For MapTab product search: returns all deals for products matching a query,
// grouped and sorted by price so user can compare stores
export interface ProductStoreDeal {
  storeId: string;
  storeName: string;
  productName: string;
  productSize: string;
  price: number;
  badge?: string;
}

export function searchNetworkDeals(query: string): ProductStoreDeal[] {
  if (!query.trim()) return [];
  const q = normalize(query.trim());
  const matchedProducts = MOCK_PRODUCTS.filter(
    (p) =>
      normalize(p.name).includes(q) ||
      normalize(p.brand).includes(q),
  );
  if (matchedProducts.length === 0) return [];

  const matchedIds = new Set(matchedProducts.map((p) => p.id));
  const rows = D.filter((d) => matchedIds.has(d.productId));
  const product = matchedProducts[0];

  return rows
    .filter((d) => d.productId === product.id)
    .sort((a, b) => a.price - b.price)
    .map((d) => ({
      storeId: d.storeId,
      storeName: d.storeName,
      productName: product.name,
      productSize: `${product.size} • ${product.brand}`,
      price: d.price,
      badge: d.badge,
    }));
}
