import {
  searchMockProducts,
  getMockProductById,
  getMockProductByBarcode,
  getMockProductDeals,
} from '../data/mockProducts';
import { Product } from '../types';

export interface ProductQuery {
  category?: string;
  search?: string;
}

export interface StoreDeal {
  storeName: string;
  price: number;
}

export const productsService = {
  list: (query?: ProductQuery): Promise<Product[]> =>
    Promise.resolve(searchMockProducts(query?.search, query?.category)),

  getById: (id: string): Promise<Product> => {
    const p = getMockProductById(id);
    return p ? Promise.resolve(p) : Promise.reject(new Error('Produto não encontrado'));
  },

  getByBarcode: (code: string): Promise<Product> => {
    const p = getMockProductByBarcode(code);
    return p ? Promise.resolve(p) : Promise.reject(new Error('Produto não encontrado'));
  },

  getDeals: (id: string): Promise<StoreDeal[]> =>
    Promise.resolve(getMockProductDeals(id)),
};
