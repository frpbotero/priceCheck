import { api } from '../lib/apiClient';
import { ListItem, ShoppingList } from '../types';

export interface AddItemPayload {
  productId?: string;
  name: string;
  size: string;
  category: string;
  price: number;
}

export const listsService = {
  list: () => api.get<ShoppingList[]>('/lists'),
  create: (name: string) => api.post<ShoppingList>('/lists', { name }),
  remove: (listId: string) => api.delete<void>(`/lists/${listId}`),

  getItems: (listId: string) =>
    api.get<ListItem[]>(`/lists/${listId}/items`),
  addItem: (listId: string, payload: AddItemPayload) =>
    api.post<ListItem>(`/lists/${listId}/items`, payload),
  toggleItem: (listId: string, itemId: string, checked: boolean) =>
    api.patch<ListItem>(`/lists/${listId}/items/${itemId}`, { checked }),
  swapItem: (listId: string, itemId: string) =>
    api.post<ListItem>(`/lists/${listId}/items/${itemId}/swap`),
  deleteItem: (listId: string, itemId: string) =>
    api.delete<void>(`/lists/${listId}/items/${itemId}`),
};
