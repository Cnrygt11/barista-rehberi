export type Inventory = { ids: string[]; updatedAt: number };
export type ShoppingItem = { itemId: string; checked: boolean };
export type ShoppingList = { items: ShoppingItem[]; updatedAt: number };
export type UserState = { inventory: Inventory; shoppingList: ShoppingList };

export const EMPTY_USER_STATE: UserState = {
  inventory: { ids: [], updatedAt: 0 },
  shoppingList: { items: [], updatedAt: 0 },
};
