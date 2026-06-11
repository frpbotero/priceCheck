import { ListItem, ShoppingList } from '../types';
import { getMockProductById } from '../data/mockProducts';

export interface AddItemPayload {
  productId?: string;
  name: string;
  size: string;
  category: string;
  price: number;
}

// ---------------------------------------------------------------------------
// LocalStorage-backed mock list service
// ---------------------------------------------------------------------------
const LS_LISTS = 'mock_shopping_lists';
const LS_ITEMS = 'mock_list_items';

function uuid(): string {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function loadLists(): ShoppingList[] {
  try { return JSON.parse(localStorage.getItem(LS_LISTS) ?? '[]'); } catch { return []; }
}
function saveLists(ls: ShoppingList[]) {
  localStorage.setItem(LS_LISTS, JSON.stringify(ls));
}
function loadItems(): ListItem[] {
  try { return JSON.parse(localStorage.getItem(LS_ITEMS) ?? '[]'); } catch { return []; }
}
function saveItems(items: ListItem[]) {
  localStorage.setItem(LS_ITEMS, JSON.stringify(items));
}

// Swap alternatives sourced from mock catalog
const ALT_PAIRS: Record<string, string> = {
  'prod_001': 'prod_019', // Arroz Branco → Arroz Integral
  'prod_019': 'prod_001',
  'prod_002': 'prod_020', // Feijão Carioca → Feijão Preto
  'prod_020': 'prod_002',
  'prod_004': 'prod_015', // Leite Integral → Manteiga (different but illustrative)
  'prod_005': 'prod_006', // Café → Açúcar
};

export const listsService = {
  list: (): Promise<ShoppingList[]> => {
    return Promise.resolve(loadLists());
  },

  create: (name: string): Promise<ShoppingList> => {
    const list: ShoppingList = { id: uuid(), name, createdAt: new Date().toISOString() };
    const lists = loadLists();
    lists.push(list);
    saveLists(lists);
    return Promise.resolve(list);
  },

  remove: (listId: string): Promise<void> => {
    saveLists(loadLists().filter((l) => l.id !== listId));
    saveItems(loadItems().filter((i) => (i as any).__listId !== listId));
    return Promise.resolve();
  },

  getItems: (listId: string): Promise<ListItem[]> => {
    const items = loadItems().filter((i) => (i as any).__listId === listId);
    return Promise.resolve(items);
  },

  addItem: (listId: string, payload: AddItemPayload): Promise<ListItem> => {
    // Enrich prices and alternative from mock catalog if productId given
    let itemAvgPrice = payload.price;
    let itemBestPrice = payload.price;
    let alt: ListItem['alternative'] = undefined;

    if (payload.productId) {
      const sourceProd = getMockProductById(payload.productId);
      if (sourceProd) {
        itemAvgPrice = sourceProd.avgPrice;
        itemBestPrice = sourceProd.bestPrice ?? sourceProd.currentPrice;
      }

      const altId = ALT_PAIRS[payload.productId];
      if (altId) {
        const altProd = getMockProductById(altId);
        if (altProd) {
          alt = {
            name: `${altProd.name} ${altProd.brand}`,
            price: altProd.currentPrice,
            savings: Math.max(0, +(itemBestPrice - altProd.currentPrice).toFixed(2)),
            imageUrl: '',
          };
        }
      }
    }

    const item: ListItem & { __listId: string } = {
      __listId: listId,
      id: uuid(),
      productId: payload.productId,
      name: payload.name,
      size: payload.size,
      category: payload.category,
      avgPrice: itemAvgPrice,
      bestPrice: itemBestPrice,
      checked: false,
      imageUrl: '',
      alternative: alt,
    };
    const items = loadItems();
    items.push(item);
    saveItems(items);
    return Promise.resolve(item);
  },

  toggleItem: (_listId: string, itemId: string, checked: boolean): Promise<ListItem> => {
    const items = loadItems();
    const idx = items.findIndex((i) => i.id === itemId);
    if (idx === -1) return Promise.reject(new Error('Item não encontrado'));
    items[idx] = { ...items[idx], checked };
    saveItems(items);
    return Promise.resolve(items[idx]);
  },

  swapItem: (_listId: string, itemId: string): Promise<ListItem> => {
    const items = loadItems();
    const idx = items.findIndex((i) => i.id === itemId);
    if (idx === -1) return Promise.reject(new Error('Item não encontrado'));
    const item = items[idx];
    if (!item.alternative) return Promise.resolve(item);

    const swapped: ListItem = {
      ...item,
      name: item.alternative.name,
      avgPrice: item.alternative.price,
      bestPrice: item.alternative.price,
      alternative: undefined,
    };
    items[idx] = { ...swapped, ...(item as any).__listId ? { __listId: (item as any).__listId } : {} };
    saveItems(items);
    return Promise.resolve(swapped);
  },

  deleteItem: (_listId: string, itemId: string): Promise<void> => {
    saveItems(loadItems().filter((i) => i.id !== itemId));
    return Promise.resolve();
  },
};
